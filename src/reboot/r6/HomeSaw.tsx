// PROTOTYPE round 6 · Home, FIRST VERSION, kept as it was judged (26 Dec 2026: "I don't like the yellow color, or how
// the page splits up"). The home page is Home.tsx. The owner: "K as the main Hero Page, with something like the end of the C Hero (not the
// log but the yellow 'no middleman between the log and your door')", then the categories "similar to the C. Simple
// and Bold with slight illustration of the particular category". So round 3's K (one door alone in a studio,
// turning, edge-on, then six more rising into a lineup), and where K ended, the picture is sawn open the way round
// 1's C was: it splits down the gap beside the middle door and the halves slide apart, like a pair of doors, onto
// the yellow message. Computers: the scroll drives both (the last 16% saws it open). Phones: it plays once by
// itself and parts at the end, then "Play again". Reduced motion: the lineup, still, and the message under it.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { config } from '../../config'
import { isWide, prefersReduced } from '../lib/film'
import { CATALOGUE } from '../r3/doors3d'
import { CategoryArt } from './Icons'
import { href, SECTIONS } from './nav'
import { Foot, Header, Visit, WA } from './Shell'
import { clamp01, contactShadow, createStage, ease, loadLeaf, makeDoor } from './three'
import './r6.css'

type V3 = [number, number, number]
interface Key {
  p: number
  pos: V3
  look: V3
  rot: number
}
// K's camera, unchanged
const DESK: Key[] = [
  { p: 0, pos: [1.1, 1.55, 8.8], look: [0.1, 1.5, 0], rot: -0.62 },
  { p: 0.33, pos: [0, 1.35, 6.6], look: [0, 1.15, 0], rot: 0 },
  { p: 0.5, pos: [0.6, 1.3, 1.95], look: [-0.3, 1.1, 0.42], rot: 0.95 },
  { p: 0.64, pos: [0, 1.3, 6.4], look: [0, 1.1, 0], rot: 0 },
  { p: 1, pos: [0, 1.6, 15.5], look: [0, 0.95, -0.6], rot: 0 },
]
const PHONE: Key[] = [
  { p: 0, pos: [0.7, 1.5, 8.6], look: [0.05, 1.3, 0], rot: -0.62 },
  { p: 0.33, pos: [0, 1.25, 6.8], look: [0, 1.1, 0], rot: 0 },
  { p: 0.5, pos: [0.5, 1.3, 2.4], look: [-0.3, 1.1, 0.42], rot: 0.95 },
  { p: 0.64, pos: [0, 1.2, 7.0], look: [0, 1.05, 0], rot: 0 },
  { p: 1, pos: [0, 1.45, 13.5], look: [0, 1.0, -0.5], rot: 0 },
]
const LINE = 7
const SLOT = [0, -1, 1, -2, 2, -3, 3]
const CAPS: [number, number][] = [
  [0.1, 0.3],
  [0.37, 0.56],
]
const PLAY_MS = 9500
const TAIL = 0.16 // computers: the last 16% of the scroll saws the picture open
const EDGE = 0.07 // once open, each half leaves this much of the screen showing
const BG = '#ebebe9' // the studio is the page's own ground

function at(keys: Key[], p: number) {
  let i = 0
  while (i < keys.length - 2 && p > keys[i + 1].p) i++
  const a = keys[i]
  const b = keys[i + 1]
  const t = ease(clamp01((p - a.p) / (b.p - a.p)))
  const mix = (u: V3, v: V3) => u.map((x, k) => x + (v[k] - x) * t) as V3
  return { pos: mix(a.pos, b.pos), look: mix(a.look, b.look), rot: a.rot + (b.rot - a.rot) * t }
}

function Message({ block }: { block?: boolean }) {
  return (
    <div className={`r6-reveal${block ? ' r6-reveal--block' : ''}`}>
      <h2>No middleman between the log and your door.</h2>
      <p>
        Logs bought whole and sawn in our own yard, then made into doors in our own factory, to the size of your
        doorway.
      </p>
      <div className="r6-reveal__ctas">
        <a className="r6-btn r6-btn--ink" href={config.mapsUrl}>
          Visit the store
        </a>
        <a className="r6-btn r6-btn--line" href={WA}>
          WhatsApp us
        </a>
      </div>
    </div>
  )
}

function Categories() {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const ol = list.current
    if (!ol) return
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.35 },
    )
    ol.querySelectorAll('li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])
  return (
    <section className="r6-cats" aria-labelledby="r6-cats-h">
      <h2 id="r6-cats-h" className="r6-h2">
        Five things, one roof.
      </h2>
      <ol className="r6-cats__list" ref={list}>
        {SECTIONS.map((s, i) => (
          <li key={s.page}>
            <a className="r6-cat" href={href(s.page)}>
              <span className="r6-cat__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="r6-cat__name">{s.name}</span>
              <span className="r6-cat__what">{s.what}</span>
              <CategoryArt page={s.page} />
              <span className="r6-cat__go" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function HomeSaw() {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const halfL = useRef<HTMLDivElement>(null)
  const halfR = useRef<HTMLDivElement>(null)
  const cvL = useRef<HTMLCanvasElement>(null)
  const cvR = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const caps = useRef<(HTMLParagraphElement | null)[]>([])
  const replay = useRef(() => {})
  const [wide] = useState(isWide)
  const [reduced] = useState(prefersReduced)
  const [split, setSplit] = useState(false)
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    const cv = canvas.current
    const tr = track.current
    const stg = stage.current
    const l = halfL.current
    const r = halfR.current
    const a = cvL.current
    const b = cvR.current
    if (!cv || !tr || !stg || !l || !r || !a || !b) return
    const st = createStage(cv, { fov: wide ? 22 : 30, background: BG })
    const { scene, camera, renderer } = st
    scene.fog = new THREE.Fog(BG, 13, 42)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ color: '#eceae6', roughness: 0.92 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)
    const key = new THREE.DirectionalLight('#fff4e6', 2.4)
    key.position.set(-4, 7, 5)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.02
    key.shadow.radius = 8
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 })
    scene.add(key)
    scene.add(new THREE.HemisphereLight('#ffffff', '#e2e0dc', 0.75))
    const rim = new THREE.DirectionalLight('#eef2ff', 0.6)
    rim.position.set(5, 4, -4)
    scene.add(rim)

    const doors: THREE.Group[] = []
    let live = true
    Promise.all(CATALOGUE.slice(0, LINE).map((d) => loadLeaf(d.id, renderer)))
      .then((tex) => {
        if (!live) return
        tex.forEach((t, i) => {
          const g = makeDoor(t)
          g.add(contactShadow(g.userData.width as number, 0.55, 0.45))
          scene.add(g)
          doors[i] = g
        })
      })
      .catch(() => {})

    // the saw: the finished picture copied to two canvases, each clipped to one side of the cut, which runs down
    // the gap between the middle door and the one to its right
    let sawn = false
    let want = false
    let xf = 0.5
    const gap = new THREE.Vector3()
    const saw = () => {
      const w0 = (doors[0]?.userData.width as number | undefined) ?? 0.9
      const w2 = (doors[2]?.userData.width as number | undefined) ?? 0.9
      gap.set((w0 / 2 + w2 / 2 + 0.42) / 2, 1.0, 0).project(camera)
      xf = Math.min(Math.max((gap.x + 1) / 2, 0.3), 0.7)
      for (const c of [a, b]) {
        c.width = cv.width
        c.height = cv.height
        c.getContext('2d')?.drawImage(cv, 0, 0)
        c.classList.add('is-ready')
      }
      const x = xf * 100
      l.style.clipPath = `inset(0 ${(100 - x).toFixed(3)}% 0 0)`
      r.style.clipPath = `inset(0 0 0 ${x.toFixed(3)}%)`
      stg.style.setProperty('--open-l', `${(-(xf - EDGE) * 100).toFixed(2)}%`)
      stg.style.setProperty('--open-r', `${((1 - xf - EDGE) * 100).toFixed(2)}%`)
      stg.classList.add('is-sawn')
      st.hold(true) // the copies are the picture now
      sawn = true
      want = false
    }
    const unsaw = () => {
      stg.classList.remove('is-sawn')
      l.style.transform = ''
      r.style.transform = ''
      sawn = false
      st.hold(false)
    }

    const keys = wide ? DESK : PHONE
    let p = reduced ? 1 : 0
    let raw = 0
    let playFrom = -1
    let partAt = -1
    const progress = () => {
      const rc = tr.getBoundingClientRect()
      return clamp01(-rc.top / Math.max(rc.height - window.innerHeight, 1))
    }
    const io = new IntersectionObserver(
      (es) => {
        if (!wide && !reduced && playFrom < 0 && es.some((e) => e.intersectionRatio > 0.55)) playFrom = performance.now()
      },
      { threshold: [0, 0.55, 1] },
    )
    io.observe(cv)
    replay.current = () => {
      setEnded(false)
      setSplit(false)
      window.setTimeout(() => {
        unsaw()
        p = 0
        partAt = -1
        playFrom = performance.now()
      }, 950)
    }
    const look = new THREE.Vector3()
    st.run(
      (dt, t) => {
        let s = 0
        if (reduced) p = 1
        else if (wide) {
          raw += (progress() - raw) * (1 - Math.exp(-dt * 7))
          p = clamp01(raw / (1 - TAIL))
          s = ease(clamp01((raw - (1 - TAIL)) / TAIL))
        } else if (playFrom >= 0 && !sawn) p = clamp01((performance.now() - playFrom) / PLAY_MS)
        const k = at(keys, p)
        camera.position.set(...k.pos)
        look.set(...k.look)
        camera.lookAt(look)
        // the lone door breathes while it waits; the lineup holds still, or the sawn copy would jump when the
        // scroll brings the live picture back
        const sway = p < 0.04 && !reduced ? Math.sin(t * 0.6) * 0.05 : 0
        doors.forEach((g, i) => {
          if (!g) return
          const w = g.userData.width as number
          const sl = SLOT[i]
          if (i === 0) {
            g.rotation.y = k.rot + sway
            g.position.set(0, 0, 0)
            return
          }
          const rise = ease(clamp01((p - 0.64 - Math.abs(sl) * 0.045) / 0.2))
          g.visible = rise > 0
          g.position.set(sl * (w + 0.42), -2.3 * (1 - rise), -Math.abs(sl) * 0.4)
          g.rotation.y = -sl * 0.07 + sway * 0.5
        })
        CAPS.forEach(([c0, c1], i) => {
          const el = caps.current[i]
          if (!el) return
          const o = reduced ? 0 : clamp01((p - c0) / 0.05) * clamp01((c1 - p) / 0.05)
          el.style.opacity = String(o)
          el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
        })
        if (title.current && wide) title.current.style.opacity = String(reduced ? 1 : clamp01(1 - p / 0.08))
        if (reduced) return
        if (wide) {
          if (s > 0.0005 && !sawn && doors.length === LINE) want = true
          if (s <= 0.0005 && sawn) unsaw()
          if (sawn) {
            l.style.transform = `translateX(${(-s * (xf - EDGE) * 100).toFixed(2)}%)`
            r.style.transform = `translateX(${(s * (1 - xf - EDGE) * 100).toFixed(2)}%)`
          }
        } else if (p >= 1 && !sawn && doors.length === LINE) {
          if (partAt < 0) partAt = performance.now() + 500 // a beat on the lineup, then the saw
          else if (performance.now() >= partAt) want = true
        }
      },
      () => {
        if (!want) return
        saw()
        if (!wide) {
          window.setTimeout(() => {
            setSplit(true)
            setEnded(true)
          }, 60)
        }
      },
    )
    return () => {
      live = false
      io.disconnect()
      st.destroy()
    }
  }, [wide, reduced])

  return (
    <div className={`rb r6 r6-home${reduced ? ' is-still' : ''}`} id="top">
      <Header current="home" />
      <section className="r6-k" aria-labelledby="r6-home-h">
        {!wide && (
          <div className="r6-k__intro">
            <h1 id="r6-home-h" className="r6-title">
              Made to measure.
            </h1>
            <p className="r6-sub">Doors pressed and finished in our own factory, for your doorway alone.</p>
          </div>
        )}
        {/* the stage's class list is the effect's (is-sawn); React's split flag lives one level up */}
        <div className={`r6-k__track${split ? ' is-split' : ''}`} ref={track}>
          <div className="r6-k__stage" ref={stage}>
            {!reduced && <Message />}
            <canvas
              ref={canvas}
              className="r6-k__gl"
              aria-label="A teak door alone in a pale studio, turning; then seven doors in a row."
            />
            <div className="r6-half r6-half--l" ref={halfL} aria-hidden="true">
              <canvas ref={cvL} />
            </div>
            <div className="r6-half r6-half--r" ref={halfR} aria-hidden="true">
              <canvas ref={cvR} />
            </div>
            {wide && (
              <div className="r6-k__title" ref={title}>
                <h1 id="r6-home-h" className="r6-title">
                  Made to measure.
                </h1>
                <p className="r6-sub">Doors pressed and finished in our own factory, for your doorway alone.</p>
              </div>
            )}
            <p className="r6-k__cap" ref={(el) => void (caps.current[0] = el)}>
              Pressed and finished in our own factory.
            </p>
            <p className="r6-k__cap r6-k__cap--right" ref={(el) => void (caps.current[1] = el)}>
              A slab of real thickness, cut to your doorway.
            </p>
            {!wide && ended && (
              <button type="button" className="r6-again" onClick={() => replay.current()}>
                Play again
              </button>
            )}
          </div>
        </div>
        {reduced && <Message block />}
      </section>
      <Categories />
      <Visit />
      <Foot />
    </div>
  )
}
