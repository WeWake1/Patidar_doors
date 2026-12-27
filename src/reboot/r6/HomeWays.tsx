// PROTOTYPE round 6 · Home, second version, KEPT AS JUDGED (26 Dec 2026: "I like the new animation which you just made",
// but the views inside the five doors "look too messy", and phones must look as good as computers). ?variant=home-ways;
// Home.tsx carries on from it. Its own copy of the doorways is ways1.ts. As written then:
// Round 3's K (one door alone in a studio, turning, edge-on, then six more rising into a
// lineup), and then the hero goes on into the site. The first ending sawed the page open onto a yellow panel (kept in
// HomeSaw.tsx); the owner liked neither the yellow nor the split, and wants "a cool animation, or a transition into
// something further ahead in the website", not a colour with words on it (26 Dec 2026). So the lineup closes up into
// one wall ("No middleman between the log and your door."), and the five doors in the middle swing open one after
// another, each onto one of the five categories, moving: the log being sawn, doors in the garden, the ply fanning
// open, WPC in the rain, the husk court. The wall is the head of the categories section; a doorway takes you through
// it to its page. Computers: the scroll drives it. Phones: it plays once by itself, walks along the five doorways as
// they open, and keeps strolling. Reduced motion: the five doors open, still.
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import * as THREE from 'three'
import { isWide, prefersReduced } from '../lib/film'
import { CategoryArt } from './Icons'
import { href, SECTIONS } from './nav'
import { Foot, Header, Visit } from './Shell'
import { clamp01, contactShadow, createStage, DOOR_H, ease, loadLeaf } from './three'
import { makeWay, waysFilm, type Way } from './ways1'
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
// the row, by place: 0 is the door K turns, and -2 to 2 are the five that open, left to right in the categories' order
// (so a WPC door opens onto WPC). The last two are only ever seen at the edges of a very wide window.
const ROW: [string, number][] = [
  ['architect-teak-door', 0],
  ['membrane-door', -1],
  ['wpc-cnc-door', 1],
  ['honne-ab-door', -2],
  ['burma-teak-door', 2],
  ['korean-membrane-door', -3],
  ['burma-border-teak-door', 3],
  ['gana-teak-polish-door', -4],
  ['mahagony-ab-door', 4],
]
const LINE = 7
const GAP = 0.42 // between two doors of the lineup, m
const SEAM = 0.082 // and of the wall: two frames
const CAPS: [number, number][] = [
  [0.1, 0.3],
  [0.37, 0.56],
]
// computers: the beats, in screens of scroll (the track is one screen longer: .r6-plain .r6-k__track)
const SCROLL = 6
const K_END = 3.6
const CLOSE: [number, number] = [3.85, 4.5]
const OPEN: [number, number] = [4.5, 5.6]
// phones: the same beats in ms, then the walk along the doorways
const PLAY_MS = 9500
const CLOSE_MS = 2300
const WALK_MS = 7500
const DIVE_MS = 850 // through a doorway to its page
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

const LINE_COPY = 'No middleman between the log and your door.'

function Categories({ headed, lead }: { headed: boolean; lead: boolean }) {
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
    <section className={`r6-cats${headed ? ' r6-cats--headed' : ''}`} aria-labelledby="r6-cats-h">
      {/* on computers the wall of doorways above is this section's head, and carries the heading */}
      {!headed && (
        <h2 id="r6-cats-h" className="r6-h2">
          Five things, one roof.
        </h2>
      )}
      {lead && <p className="r6-cats__lead">{LINE_COPY}</p>}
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

/** What the closed-up wall stands on: a soft dark line along its foot, in place of a blob under every door. */
function wallShadow() {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 64
  const g = c.getContext('2d')
  if (g) {
    const grd = g.createLinearGradient(0, 0, 0, 64)
    grd.addColorStop(0, 'rgba(0,0,0,0)')
    grd.addColorStop(0.5, 'rgba(0,0,0,0.36)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 4, 64)
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 0.42),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0 }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.003
  return m
}

const { lerp } = THREE.MathUtils
const mix = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.lerp(b, t)

export function HomeWays() {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLParagraphElement>(null)
  const roof = useRef<HTMLHeadingElement>(null)
  const caps = useRef<(HTMLParagraphElement | null)[]>([])
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  const replay = useRef(() => {})
  const enter = useRef<(i: number) => boolean>(() => false)
  const [wide] = useState(isWide)
  const [reduced] = useState(prefersReduced)
  const [ended, setEnded] = useState(false)
  const headed = wide && !reduced

  useEffect(() => {
    const cv = canvas.current
    const tr = track.current
    const stg = stage.current
    if (!cv || !tr || !stg) return
    const st = createStage(cv, { fov: wide ? 22 : 30, background: BG })
    const { scene, camera, renderer } = st
    const fog = new THREE.Fog(BG, 13, 42)
    scene.fog = fog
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

    const film = waysFilm(renderer, wide, reduced)
    const wall = wallShadow()
    scene.add(wall)
    const row = ROW.slice(0, wide ? ROW.length : LINE)
    const ways: Way[] = []
    const at0: number[] = [] // each door's distance from the middle with no gaps at all
    const blobs: THREE.MeshBasicMaterial[] = []
    // the five that open, left to right: their index in the row
    const five = [-2, -1, 0, 1, 2].map((sl) => row.findIndex((r) => r[1] === sl))
    let live = true
    Promise.all([film.ready, ...row.map(([id]) => loadLeaf(id, renderer))])
      .then(([, ...tex]) => {
        if (!live) return
        const made = tex.map((t, i) => {
          const sl = row[i][1]
          const w = makeWay(t as THREE.Texture, film.map, wide ? 2.3 : 1.2, Math.abs(sl) <= 2 ? sl + 2 : undefined)
          const blob = contactShadow(w.width, 0.55, 0.45)
          blobs[i] = blob.material as THREE.MeshBasicMaterial
          w.group.add(blob)
          w.group.visible = i === 0
          scene.add(w.group)
          return w
        })
        const width = (sl: number) => made[row.findIndex((r) => r[1] === sl)]?.width ?? 0
        row.forEach(([, sl], i) => {
          let x = sl ? (width(0) + width(sl)) / 2 : 0
          for (let k = 1; k < Math.abs(sl); k++) x += width(k * Math.sign(sl))
          at0[i] = x * Math.sign(sl)
        })
        ways.push(...made)
        frameWall()
      })
      .catch(() => {})

    // where the camera ends: level, square on to the wall, far enough back that the five doorways fit the window with
    // the heading over them and their names under them. Phones stand closer and walk along.
    const end = new THREE.Vector3(0, 1.4, 9)
    const xOf = (i: number) => at0[i] + row[i][1] * SEAM
    const frameWall = () => {
      const h = stg.clientHeight
      if (!h) return
      const words = wide ? (reduced ? title.current : roof.current) : null
      const top = words ? Math.min((words.offsetTop + words.offsetHeight + 32) / h, 0.5) : 0.14
      let foot = wide ? 0.865 : 0.8
      let tall = DOOR_H / (foot - top) // the window's height at the wall, m
      if (wide && ways.length) {
        const half = Math.max(...five.map((i) => Math.abs(xOf(i)) + ways[i].width / 2)) + 0.16
        tall = Math.max(tall, (2 * half * h) / stg.clientWidth)
        foot -= (foot - top - DOOR_H / tall) * 0.6 // a narrow window leaves height over: most of it goes under the wall
      }
      end.set(0, (foot - 0.5) * tall, tall / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    }
    const ro = new ResizeObserver(frameWall)
    ro.observe(stg)
    if (roof.current) ro.observe(roof.current)
    frameWall()

    const keys = wide ? DESK : PHONE
    let raw = 0
    let playFrom = -1
    let done = false
    let dive = -1
    let diveAt = 0
    let still = 0 // phones: how far the furthest walk got, so an opened door stays open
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
      done = false
      still = 0
      film.rewind()
      playFrom = performance.now()
    }
    enter.current = (i) => {
      if (reduced || !ways.length || dive >= 0) return false
      dive = i
      diveAt = performance.now()
      stg.dataset.into = SECTIONS[i].page
      window.setTimeout(() => {
        window.location.href = href(SECTIONS[i].page)
      }, DIVE_MS)
      return true
    }
    // back from a category's page: the browser may bring this one back exactly as it was left, mid-doorway
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      dive = -1
      delete stg.dataset.into
    }
    window.addEventListener('pageshow', onShow)

    const pos = new THREE.Vector3()
    const look = new THREE.Vector3()
    const goal = new THREE.Vector3()
    const ref = new THREE.Vector3()
    const pt = new THREE.Vector3()
    const show = (el: HTMLElement | null, o: number) => {
      if (!el) return
      el.style.opacity = o.toFixed(3)
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
    }
    st.run((dt, t) => {
      let p = reduced ? 1 : 0 // K
      let c = reduced ? 1 : 0 // the row closing up
      let o = reduced ? 1 : 0 // the five opening
      let say = 0 // the line over the wall
      let walk = 0 // phones: where along the doorways
      let cam = reduced ? 1 : 0 // from K's last frame to the wall
      const x0 = ways.length ? xOf(five[0]) : 0
      const x1 = ways.length ? xOf(five[4]) : 0
      if (wide && !reduced) {
        raw += (progress() - raw) * (1 - Math.exp(-dt * 7))
        const v = raw * SCROLL
        p = clamp01(v / K_END)
        c = clamp01((v - CLOSE[0]) / (CLOSE[1] - CLOSE[0]))
        o = clamp01((v - OPEN[0]) / (OPEN[1] - OPEN[0]))
        cam = ease(clamp01((v - CLOSE[0]) / (OPEN[1] - 0.35 - CLOSE[0])))
        say = clamp01((v - 3.3) / 0.2) * clamp01((4.45 - v) / 0.18)
        if (v > 2) film.load()
      } else if (!reduced && playFrom >= 0) {
        const ms = performance.now() - playFrom
        p = clamp01(ms / PLAY_MS)
        c = clamp01((ms - PLAY_MS - 200) / (CLOSE_MS - 200))
        say = clamp01((ms - PLAY_MS * 0.9) / 350) * clamp01((PLAY_MS + CLOSE_MS - ms) / 350)
        const w = (ms - PLAY_MS - CLOSE_MS) / WALK_MS
        o = clamp01(w)
        cam = ease(clamp01((ms - PLAY_MS - CLOSE_MS * 0.55) / (CLOSE_MS * 0.45 + 1500)))
        // out to the first doorway, along to the last, then there and back for as long as you look
        const along = (u: number) => (1 - Math.cos(Math.PI * u)) / 2
        walk = w < 1 ? along(clamp01((w - 0.2) / 0.8)) : along(1 + ((ms - PLAY_MS - CLOSE_MS - WALK_MS) / WALK_MS) * 0.6)
        still = Math.max(still, walk)
        if (ms > PLAY_MS * 0.4) film.load()
        if (w >= 1 && !done) {
          done = true
          setEnded(true)
        }
      }
      film.play(o > 0)

      const k = at(keys, p)
      goal.copy(end)
      if (!wide) goal.x = reduced ? 0 : lerp(x0, x1, walk)
      mix(pos.set(...k.pos), goal, cam)
      goal.z = 0
      mix(look.set(...k.look), goal, cam)
      if (dive >= 0 && ways.length) {
        // up to the doorway and into it
        const u = clamp01((performance.now() - diveAt) / DIVE_MS)
        const x = xOf(five[dive])
        mix(pos, goal.set(x, 1.12, -0.35), u * u * (3 - 2 * u))
        mix(look, goal.set(x, 1.12, -1.1), Math.min(u * 1.6, 1))
      }
      camera.position.copy(pos)
      camera.lookAt(look)
      fog.near = Math.max(13, pos.z + 2) // the haze is for the far floor, never the doors
      fog.far = fog.near + 29

      // the lone door breathes while it waits
      const sway = p < 0.04 && !reduced ? Math.sin(t * 0.6) * 0.05 : 0
      ways.forEach((w, i) => {
        const sl = row[i][1]
        const n = Math.abs(sl)
        // inner doors dock first, so an outer one always has room to follow
        const shut = ease(clamp01((c - Math.max(n - 1, 0) * 0.09) / 0.72))
        const rise = n ? ease(clamp01((p - 0.64 - Math.min(n, 3) * 0.045) / 0.2)) : 1
        w.group.visible = rise > 0
        w.group.position.set(at0[i] + sl * lerp(GAP, SEAM, shut), -2.3 * (1 - rise), -n * 0.4 * (1 - shut))
        w.group.rotation.y = n ? -sl * 0.07 * (1 - shut) : k.rot + sway
        blobs[i].opacity = 1 - shut
        w.frame(shut)
      })
      wall.material.opacity = ease(c)
      five.forEach((wi, i) => {
        const w = ways[wi]
        const el = links.current[i]
        if (!w) return
        // computers: a wave from the left; phones: each as you come up to it
        const open = reduced
          ? 1
          : wide
            ? ease(clamp01((o - i * 0.12) / 0.52))
            : ease(i === 0 ? clamp01((o - 0.06) / 0.2) : clamp01((lerp(x0, x1, still) - xOf(wi) + 1.25) / 0.95))
        w.open(open)
        ref.copy(end)
        if (!wide) ref.x = w.group.position.x
        w.see(ref)
        if (!el) return
        const on = clamp01((open - 0.45) / 0.4) * (dive < 0 ? 1 : 0)
        show(el, on)
        if (on <= 0) return
        camera.updateMatrixWorld()
        pt.set(w.group.position.x - w.width / 2, DOOR_H, 0).project(camera)
        const l = ((pt.x + 1) / 2) * stg.clientWidth
        const top = ((1 - pt.y) / 2) * stg.clientHeight
        pt.set(w.group.position.x + w.width / 2, 0, 0).project(camera)
        el.style.transform = `translate(${l.toFixed(1)}px, ${top.toFixed(1)}px)`
        el.style.width = `${(((pt.x + 1) / 2) * stg.clientWidth - l).toFixed(1)}px`
        el.style.setProperty('--tall', `${(((1 - pt.y) / 2) * stg.clientHeight - top).toFixed(1)}px`)
      })
      CAPS.forEach(([c0, c1], i) => show(caps.current[i], reduced ? 0 : clamp01((p - c0) / 0.05) * clamp01((c1 - p) / 0.05)))
      show(line.current, say)
      if (headed) show(roof.current, clamp01((o - 0.3) / 0.25) * (dive < 0 ? 1 : 0))
      if (title.current) title.current.style.opacity = String(reduced ? 1 : clamp01(1 - p / 0.08))
    })
    return () => {
      live = false
      window.removeEventListener('pageshow', onShow)
      io.disconnect()
      ro.disconnect()
      film.destroy()
      st.destroy()
    }
  }, [wide, reduced, headed])

  const go = (i: number) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return // a new tab, if that's asked for
    if (enter.current(i)) e.preventDefault()
  }

  return (
    <div className={`rb r6 r6-home r6-plain${reduced ? ' is-still' : ''}`} id="top">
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
        <div className="r6-k__track" ref={track}>
          <div className="r6-k__stage" ref={stage}>
            <canvas
              ref={canvas}
              className="r6-k__gl"
              aria-label="A teak door alone in a pale studio, turning; then a row of doors that closes up into one wall, and five of them swing open onto the five things we sell."
            />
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
            {!reduced && (
              <p className="r6-k__line" ref={line}>
                {LINE_COPY}
              </p>
            )}
            {headed && (
              <h2 id="r6-cats-h" className="r6-h2 r6-ways__h" ref={roof}>
                Five things, one roof.
              </h2>
            )}
            <nav className="r6-ways" aria-label="The five categories">
              {SECTIONS.map((s, i) => (
                <a
                  key={s.page}
                  className="r6-way"
                  href={href(s.page)}
                  onClick={go(i)}
                  ref={(el) => void (links.current[i] = el)}
                >
                  <span>{s.name}</span>
                </a>
              ))}
            </nav>
            {!wide && ended && (
              <button type="button" className="r6-again" onClick={() => replay.current()}>
                Play again
              </button>
            )}
          </div>
        </div>
      </section>
      <Categories headed={headed} lead={reduced} />
      <Visit />
      <Foot />
    </div>
  )
}
