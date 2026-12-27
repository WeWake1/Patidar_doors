// PROTOTYPE round 6 · Home. Round 3's K (one door alone in a studio, turning, edge-on, then six more rising into a
// lineup), and then the hero goes on into the site: the lineup closes up into one wall ("No middleman between the log
// and your door."), and the five doors in the middle open one after another, each onto one of the five categories. A
// doorway takes you through it to its page.
// Third version (26 Dec 2026). The owner likes the animation (kept as they saw it in HomeWays.tsx), but the views inside
// the doors were "too messy" and phones have to look as good as computers. So: the five doors open onto one matching
// set of rooms (rooms.ts, shown three ways to choose from), and on phones the hero is the whole screen, with a camera of
// its own: one zone for words at the top, the doors under it, the seven standing one behind another, and then each doorway
// standing nearly as tall as the screen (a door has a phone's shape), walked past one at a time.
// Below it (26 Dec 2026, "finish the rest of the home page"): the five in a list, the film of how a door gets made
// (Making.tsx), any door in one room (Room.tsx), how it goes and the visit (Below.tsx).
// Computers: the scroll drives it. Phones: never the scroll (decisions, round 1 Q11): it plays once by itself, and at the
// doorways a sideways swipe takes over. Reduced motion: the five doors open, still.
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import * as THREE from 'three'
import { isWide, prefersReduced } from '../lib/film'
import { Come, End, How } from './Below'
import { Arrow, CategoryArt } from './Icons'
import { Making } from './Making'
import { href, SECTIONS } from './nav'
import { Room } from './Room'
import { makeRooms, type Inside } from './rooms'
import { Header } from './Shell'
import { clamp01, contactShadow, createStage, DOOR_H, ease, loadLeaf, type Stage } from './three'
import { makeWay, type Way } from './ways'
import './r6.css'
import './home.css'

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
const FLOCK = [0.33, 0.95] // phones' lineup: each door this far out from the one before it, and this far behind it, m
const CAPS: [number, number][] = [
  [0.1, 0.3],
  [0.37, 0.56],
]
// computers: the beats, in screens of scroll (the track is one screen longer: .r6-plain .r6-k__track)
const SCROLL = 6
const K_END = 3.6
const CLOSE: [number, number] = [3.85, 4.5]
const OPEN: [number, number] = [4.5, 5.6]
// phones: the same beats in ms
const HOLD_MS = 1700 // the door alone, under the headline
const K_MS = 7000
const K_AT: [number, number][] = [
  // K's p at each share of K_MS: the close-up gets longer than its share, to be read
  [0, 0],
  [0.27, 0.33],
  [0.5, 0.5],
  [0.68, 0.64],
  [1, 1],
]
const CAPS_MS: [number, number][] = [
  [600, 2500],
  [2900, 4900],
]
const CLOSE_MS = 1900
const SWING_MS = 1300 // a door opening
const STOP_MS = 3200 // at each doorway: long enough to see its film out
const BAR = 64 // px at the foot of a phone's stage kept clear of the prototype's own bar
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
        <h2 id="r6-cats-h" className="r6-d r6-big">
          Five things, one roof.
        </h2>
      )}
      {lead && <p className="r6-cats__lead">{LINE_COPY}</p>}
      <ol className="r6-cats__list" ref={list}>
        {SECTIONS.map((s) => (
          <li key={s.page}>
            <a className="r6-cat" href={href(s.page)}>
              <span className="r6-cat__name">{s.name}</span>
              <span className="r6-cat__what">{s.what}</span>
              <CategoryArt page={s.page} />
              <Arrow />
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
const between = (v: number, [a, b]: [number, number], soft: number) => clamp01((v - a) / soft) * clamp01((b - v) / soft)

/** Where to stand, level and square on, for a door to reach from `top` to `foot` px of a stage `h` px tall. */
const stand = (top: number, foot: number, h: number, fov: number) => {
  const tall = (DOOR_H * h) / (foot - top)
  return { y: (foot / h - 0.5) * tall, z: tall / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2)) }
}

export function Home({ inside = 'film' }: { inside?: Inside }) {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLParagraphElement>(null)
  const roof = useRef<HTMLHeadingElement>(null)
  const ticks = useRef<HTMLParagraphElement>(null)
  const caps = useRef<(HTMLParagraphElement | null)[]>([])
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  const replay = useRef(() => {})
  const visit = useRef<(i: number) => void>(() => {})
  const enter = useRef<(i: number) => boolean>(() => false)
  const [wide] = useState(isWide)
  const [reduced] = useState(prefersReduced)
  const [ended, setEnded] = useState(false)
  const [flat, setFlat] = useState(false) // no 3D here: a picture of the first moment, and the page goes on
  const headed = wide && !reduced && !flat

  useEffect(() => {
    const cv = canvas.current
    const tr = track.current
    const stg = stage.current
    if (!cv || !tr || !stg) return
    const fov = wide ? 22 : 30
    let st: Stage
    try {
      st = createStage(cv, { fov, background: BG })
    } catch {
      setFlat(true)
      return
    }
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
    key.shadow.mapSize.setScalar(wide ? 2048 : 1024)
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.02
    key.shadow.radius = 8
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 })
    scene.add(key)
    scene.add(new THREE.HemisphereLight('#ffffff', '#e2e0dc', 0.75))
    const rim = new THREE.DirectionalLight('#eef2ff', 0.6)
    rim.position.set(5, 4, -4)
    scene.add(rim)
    renderer.shadowMap.autoUpdate = false // redrawn only when a door has moved

    const rooms = makeRooms(renderer, inside, reduced)
    const wall = wallShadow()
    scene.add(wall)
    const row = ROW.slice(0, wide ? ROW.length : LINE)
    const ways: Way[] = []
    const at0: number[] = [] // each door's distance from the middle with no gaps at all
    const blobs: THREE.MeshBasicMaterial[] = []
    // the five that open, left to right: their index in the row
    const five = [-2, -1, 0, 1, 2].map((sl) => row.findIndex((r) => r[1] === sl))
    let live = true
    let dirty = true // something to draw besides what the frame loop can see for itself
    // pictures the graphics card has yet to be handed. Left to itself it takes each one the moment it is first drawn, which
    // is the moment six doors rise at once; so they go over one at a time while the first door still stands alone
    const toCard: THREE.Texture[] = []
    Promise.all([rooms.ready, ...row.map(([id]) => loadLeaf(id, renderer))])
      .then(([, ...tex]) => {
        if (!live) return
        const made = tex.map((t, i) => {
          const sl = row[i][1]
          const w = makeWay(t as THREE.Texture, rooms.views[sl + 2])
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
        toCard.push(...(tex as THREE.Texture[]).slice(1), ...rooms.views.flatMap((r) => r.a.value ?? []))
        setOut()
        renderer.compile(scene, camera) // the frames' and the rooms' shaders too, for the same reason
      })
      .catch(() => live && setFlat(true))
    const xOf = (i: number) => at0[i] + row[i][1] * SEAM
    let rowHalf = 0 // half the wall's length, and half of what a phone sees of it, m
    let sight = 0
    /** phones: the x of a place along the five doorways, 0 to 4 and anything between */
    const along = (u: number) => {
      if (!ways.length) return 0
      const i = Math.min(Math.max(Math.floor(u), 0), 3)
      const over = Math.max(rowHalf - sight, 0) // on its side a phone sees the whole row, and has nowhere to go
      return Math.min(Math.max(lerp(xOf(five[i]), xOf(five[i + 1]), u - i), -over), over)
    }

    // where the camera ends: level, square on to the wall. Computers: far enough back that the five doorways fit the
    // window with the heading over them and their names under them. Phones: one doorway, as big as the screen lets it be.
    const end = new THREE.Vector3(0, 1.4, 9)
    let keys = DESK
    const setOut = () => {
      const h = stg.clientHeight
      if (!h) return
      dirty = true
      if (!wide) {
        const top = title.current?.offsetTop ?? 88 // the zone for words starts under the header
        const lying = stg.clientWidth > h * 1.2 // a phone on its side: the words beside the doors, not over them (r6.css)
        const said = title.current && !lying ? top + title.current.offsetHeight : 0
        const foot = h - BAR - 20
        const alone = stand(lying ? top : Math.min(said + 26, h * 0.42), foot, h, fov)
        const near = stand(lying ? top : top + 92, foot, h, fov)
        const free = [lying ? top : top + 100, h - BAR - 24] // between the line and the foot
        const half = Math.tan(THREE.MathUtils.degToRad(fov / 2))
        const far = Math.max(1.6 / (half * (stg.clientWidth / h)) - 1.4, (3.2 * h) / (free[1] - free[0]) / 2 / half)
        const mid = 0.98 + ((free[0] + free[1]) / 2 / h - 0.5) * 2 * half * far
        keys = [
          { p: 0, pos: [0.55, alone.y, alone.z], look: [0.03, alone.y, 0], rot: -0.62 },
          { p: 0.33, pos: [0, near.y, near.z], look: [0, near.y, 0], rot: 0 },
          { p: 0.5, pos: [0.62, 2.3, 2.55], look: [-0.2, 1.72, 0.3], rot: 0.95 }, // over its top corner: how thick it is
          { p: 0.64, pos: [0, near.y, near.z], look: [0, near.y, 0], rot: 0 },
          // over the seven, standing one behind another like a team photograph (see FLOCK): a tall screen's own lineup
          { p: 1, pos: [0, mid + far * 0.32, far * 0.947 - 1.2], look: [0, mid, -1.2], rot: 0 },
        ]
        if (lying)
          keys = keys.map((k) => {
            const aside = 0.42 * half * (stg.clientWidth / h) * Math.hypot(k.pos[0] - k.look[0], k.pos[2] - k.look[2])
            return { ...k, pos: [k.pos[0] - aside, k.pos[1], k.pos[2]], look: [k.look[0] - aside, k.look[1], k.look[2]] }
          })
        const over = links.current[0] ? -parseFloat(getComputedStyle(links.current[0]).marginTop) : 60 // a doorway's name (r6.css)
        const s = stand(over + (reduced ? 12 : lying ? top - 36 : top), h - BAR - (lying ? 30 : 46), h, fov)
        end.set(0, s.y, s.z)
        sight = (s.z * half * stg.clientWidth) / h
        rowHalf = Math.max(...ways.map((w, i) => Math.abs(xOf(i)) + w.width / 2), 0) + 0.06
        if (ways.length) wall.scale.x = (2 * rowHalf) / 14
        return
      }
      const words = reduced ? title.current : roof.current
      const top = words ? Math.min((words.offsetTop + words.offsetHeight + 32) / h, 0.5) : 0.14
      let foot = 0.865
      let tall = DOOR_H / (foot - top) // the window's height at the wall, m
      if (ways.length) {
        const half = Math.max(...five.map((i) => Math.abs(xOf(i)) + ways[i].width / 2)) + 0.16
        tall = Math.max(tall, (2 * half * h) / stg.clientWidth)
        foot -= (foot - top - DOOR_H / tall) * 0.6 // a narrow window leaves height over: most of it goes under the wall
      }
      end.set(0, (foot - 0.5) * tall, tall / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2)))
    }
    const ro = new ResizeObserver(setOut)
    ro.observe(stg)
    if (roof.current) ro.observe(roof.current)
    if (title.current) ro.observe(title.current)
    setOut()

    let raw = 0
    let playFrom = -1
    let done = false
    let dive = -1
    let diveAt = 0
    let seen = false // phones hold their breath when the stage is scrolled away
    let facing = false // most of the stage is on screen
    // phones, at the doorways: where we are (0 to 4), how fast, where we are going, and whose hand it is in
    let u = 0
    let v = 0
    let goal = 0
    let swiped = false
    let held = false
    const since: number[] = [0, 0, 0, 0, 0] // when each door began to open; 0: shut
    const progress = () => {
      const rc = tr.getBoundingClientRect()
      return clamp01(-rc.top / Math.max(rc.height - window.innerHeight, 1))
    }
    const io = new IntersectionObserver(
      (es) => {
        const r = es[es.length - 1].intersectionRatio
        seen = r > 0
        if (!seen) SECTIONS.forEach((_, i) => rooms.rest(i, true)) // the frame loop sleeps off screen: put films to bed
        facing = r > 0.55
      },
      { threshold: [0, 0.55, 1] },
    )
    io.observe(cv)
    replay.current = () => {
      setEnded(false)
      done = swiped = false
      u = v = goal = 0
      since.fill(0)
      playFrom = performance.now()
    }
    visit.current = (i) => {
      if (wide || dive >= 0) return
      swiped = true
      goal = i
      if (reduced) u = i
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
      dirty = true
      delete stg.dataset.into
    }
    window.addEventListener('pageshow', onShow)

    // phones: a sideways swipe along the doorways. Up and down stay the page's own (touch-action: pan-y)
    let from: { x: number; u: number; t: number } | null = null
    let dragged = false
    const doorPx = () => (stg.clientHeight / (2 * end.z * Math.tan(THREE.MathUtils.degToRad(fov / 2)))) * 1.1
    const down = (e: PointerEvent) => {
      dragged = false
      if (goalsOpen() && dive < 0) from = { x: e.clientX, u, t: performance.now() }
    }
    const move = (e: PointerEvent) => {
      if (!from) return
      const dx = e.clientX - from.x
      if (!held && Math.abs(dx) > 8) {
        held = dragged = swiped = true
        stg.setPointerCapture(e.pointerId)
      }
      if (!held) return
      const to = from.u - dx / doorPx()
      const was = u
      u = to < 0 ? to * 0.35 : to > 4 ? 4 + (to - 4) * 0.35 : to // past either end it pulls back
      const t = performance.now()
      v = lerp(v, ((u - was) / Math.max(t - from.t, 1)) * 1000, 0.5)
      from.t = t
    }
    const up = () => {
      if (held && from) {
        const a = Math.round(from.u)
        goal = Math.min(Math.max(Math.round(u + v * 0.22), a - 1, 0), a + 1, 4) // one doorway a swipe
        if (reduced) u = goal
      }
      held = false
      from = null
    }
    const click = (e: Event) => {
      if (dragged) {
        e.preventDefault()
        e.stopPropagation()
      }
      dragged = false
    }
    if (!wide) {
      stg.addEventListener('pointerdown', down)
      stg.addEventListener('pointermove', move)
      stg.addEventListener('pointerup', up)
      stg.addEventListener('pointercancel', up)
      stg.addEventListener('click', click, true)
    }
    const goalsOpen = () => reduced || (playFrom >= 0 && performance.now() - playFrom > HOLD_MS + K_MS + CLOSE_MS)

    const pos = new THREE.Vector3()
    const look = new THREE.Vector3()
    const to = new THREE.Vector3()
    const ref = new THREE.Vector3()
    const pt = new THREE.Vector3()
    const show = (el: HTMLElement | null, o: number) => {
      if (!el) return
      el.style.opacity = o.toFixed(3)
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
    }
    // a slow phone gets fewer pixels rather than fewer frames
    let ema = 1 / 60
    let slow = 0
    let was = ''
    let shadows = ''
    st.run((dt, t) => {
      const now = performance.now()
      // on a slow connection the doors come late: the headline waits for them, and only then does it play
      if (!wide && !reduced && playFrom < 0 && facing && ways.length) playFrom = now
      let p = reduced ? 1 : 0 // K
      let c = reduced ? 1 : 0 // the row closing up
      let o = reduced ? 1 : 0 // the five opening
      let say = 0 // the line over the wall
      let cam = reduced ? 1 : 0 // from K's last frame to the wall
      let ms = 0 // phones: into the film, once the headline has had its moment
      if (wide && !reduced) {
        raw += (progress() - raw) * (1 - Math.exp(-dt * 7))
        const s = raw * SCROLL
        p = clamp01(s / K_END)
        c = clamp01((s - CLOSE[0]) / (CLOSE[1] - CLOSE[0]))
        o = clamp01((s - OPEN[0]) / (OPEN[1] - OPEN[0]))
        cam = ease(clamp01((s - CLOSE[0]) / (OPEN[1] - 0.35 - CLOSE[0])))
        say = clamp01((s - 3.3) / 0.2) * clamp01((4.45 - s) / 0.18)
        if (s > 2) SECTIONS.forEach((_, i) => rooms.load(i))
      } else if (!reduced && playFrom >= 0) {
        ms = now - playFrom - HOLD_MS
        const m = clamp01(ms / K_MS)
        const n = Math.max(K_AT.findIndex(([x]) => m <= x), 1)
        const [x0, y0] = K_AT[n - 1]
        const [x1, y1] = K_AT[n]
        p = y0 + ((y1 - y0) * (m - x0)) / (x1 - x0)
        c = clamp01((ms - K_MS - 250) / (CLOSE_MS - 500))
        cam = ease(clamp01((ms - K_MS - CLOSE_MS * 0.35) / (CLOSE_MS * 0.65 + 500)))
        say = between(ms, [K_MS * 0.8, K_MS + CLOSE_MS * 0.8], 350)
        const w = ms - K_MS - CLOSE_MS
        if (ms > K_MS * 0.3) rooms.load(0)
        if (w > 0) {
          // to each doorway in turn, a stop at each, and one long look back along the row; a swipe takes over for good
          const n = Math.floor(w / STOP_MS)
          if (!swiped) goal = n < 5 ? n : 0
          if (!done && (n >= 5 || swiped)) {
            done = true
            setEnded(true)
          }
          if (!held) {
            const f = !swiped && n >= 5 ? 1.7 : 5.2 // a spring that never overshoots
            v += (f * f * (goal - u) - 2 * f * v) * dt
            u += v * dt
          }
          const i = Math.min(Math.max(Math.round(u), 0), 4)
          if (Math.abs(u - i) < 0.6) {
            rooms.load(i)
            if (i < 4) rooms.load(i + 1)
            since[i] ||= now
          }
        }
      }

      const k = at(keys, p)
      to.copy(end)
      if (!wide) to.x = along(u)
      mix(pos.set(...k.pos), to, cam)
      to.z = 0
      mix(look.set(...k.look), to, cam)
      if (dive >= 0 && ways.length) {
        // up to the doorway and into it
        const d = clamp01((now - diveAt) / DIVE_MS)
        const x = xOf(five[dive])
        mix(pos, to.set(x, 1.12, -0.35), d * d * (3 - 2 * d))
        mix(look, to.set(x, 1.12, -1.1), Math.min(d * 1.6, 1))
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
        if (wide || reduced) {
          w.group.position.set(at0[i] + sl * lerp(GAP, SEAM, shut), -2.3 * (1 - rise), -n * 0.4 * (1 - shut))
          w.group.rotation.y = n ? -sl * 0.07 * (1 - shut) : k.rot + sway
        } else {
          // phones: out from behind each other first, then forward into line
          const out = ease(clamp01(c / 0.66))
          w.group.position.set(
            lerp(sl * FLOCK[0], at0[i] + sl * SEAM, out),
            -2.3 * (1 - rise),
            -n * FLOCK[1] * (1 - ease(clamp01((c - 0.3) / 0.7))),
          )
          w.group.rotation.y = n ? 0 : k.rot + sway
        }
        blobs[i].opacity = 1 - shut
        w.frame(shut)
      })
      wall.material.opacity = ease(c)
      const opens = five.map((wi, i) => {
        const w = ways[wi]
        const el = links.current[i]
        if (!w) return 0
        // computers: a wave from the left; phones: each as you come up to it, and it stays open
        const open = reduced
          ? 1
          : wide
            ? ease(clamp01((o - i * 0.12) / 0.52))
            : ease(since[i] ? clamp01((now - since[i]) / SWING_MS) : 0)
        ref.copy(end)
        if (!wide) ref.x = along(i)
        w.see(ref)
        w.open(open)
        rooms.show(i, open > 0.12)
        rooms.rest(i, !seen || (!wide && Math.abs(u - i) > 1.3))
        if (!el) return open
        const on = clamp01((open - 0.45) / 0.4) * (dive < 0 ? 1 : 0)
        show(el, on)
        if (on <= 0) return open
        camera.updateMatrixWorld()
        pt.set(w.group.position.x - w.width / 2, DOOR_H, 0).project(camera)
        const l = ((pt.x + 1) / 2) * stg.clientWidth
        const top = ((1 - pt.y) / 2) * stg.clientHeight
        pt.set(w.group.position.x + w.width / 2, 0, 0).project(camera)
        el.style.transform = `translate(${l.toFixed(1)}px, ${top.toFixed(1)}px)`
        el.style.width = `${(((pt.x + 1) / 2) * stg.clientWidth - l).toFixed(1)}px`
        el.style.setProperty('--tall', `${(((1 - pt.y) / 2) * stg.clientHeight - top).toFixed(1)}px`)
        // phones have room for one name at a time: the doorway you are at
        if (!wide) el.style.setProperty('--name', clamp01(1.25 - Math.abs(u - i) * 2.6).toFixed(3))
        return open
      })
      CAPS.forEach((w, i) =>
        show(caps.current[i], reduced ? 0 : wide ? between(p, w, 0.05) : playFrom < 0 ? 0 : between(ms, CAPS_MS[i], 350)),
      )
      show(line.current, say)
      if (headed) show(roof.current, clamp01((o - 0.3) / 0.25) * (dive < 0 ? 1 : 0))
      if (title.current)
        title.current.style.opacity = String(reduced ? 1 : wide ? clamp01(1 - p / 0.08) : playFrom < 0 ? 1 : clamp01(1 - ms / 400))
      if (ticks.current && !wide) {
        show(ticks.current, reduced ? 1 : clamp01((ms - K_MS - CLOSE_MS) / 500) * (dive < 0 ? 1 : 0))
        ticks.current.dataset.at = String(Math.min(Math.max(Math.round(u), 0), 4))
      }

      // draw only when the picture has changed: at rest, a phone's battery is its own
      const moving = rooms.tick(now)
      const shape = [p, c, sway, ...opens].map((x) => x.toFixed(4)).join()
      if (shape !== shadows || dirty) renderer.shadowMap.needsUpdate = true
      shadows = shape
      const is = `${shape}|${pos.x.toFixed(4)}|${pos.y.toFixed(4)}|${pos.z.toFixed(4)}|${cv.clientWidth}x${cv.clientHeight}`
      const draw = ways.length > 0 && (dirty || moving || is !== was) // an empty studio is not worth showing
      const next = toCard.shift()
      if (next) renderer.initTexture(next)
      st.hold(!draw)
      was = is
      dirty = false
      if (!wide && draw) {
        ema += (dt - ema) * 0.06
        slow = ema > 1 / 42 ? slow + 1 : 0
        const dpr = renderer.getPixelRatio()
        if (slow > 40 && dpr > 1) {
          renderer.setPixelRatio(Math.max(dpr * 0.8, 1))
          slow = -30
        }
      }
    })
    return () => {
      live = false
      window.removeEventListener('pageshow', onShow)
      stg.removeEventListener('pointerdown', down)
      stg.removeEventListener('pointermove', move)
      stg.removeEventListener('pointerup', up)
      stg.removeEventListener('pointercancel', up)
      stg.removeEventListener('click', click, true)
      io.disconnect()
      ro.disconnect()
      rooms.destroy()
      st.destroy()
    }
  }, [wide, reduced, headed, inside])

  const go = (i: number) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return // a new tab, if that's asked for
    if (enter.current(i)) e.preventDefault()
  }
  const words = (
    <>
      <h1 id="r6-home-h" className="r6-title">
        Made to measure.
      </h1>
      <p className="r6-sub">Doors pressed and finished in our own factory, for your doorway alone.</p>
    </>
  )

  return (
    <div className={`rb r6 r6-home r6-plain r6-walk${reduced ? ' is-still' : ''}`} id="top">
      <Header current="home" />
      {flat ? (
        <section className="r6-flat" aria-labelledby="r6-home-h">
          {words}
          <div className="r6-flat__pic">
            <img src="/reboot/frames/r6/hero-door.webp" width={780} height={1440} alt="A carved teak door with a lock, standing alone." />
          </div>
        </section>
      ) : (
        <section className="r6-k" aria-labelledby="r6-home-h">
          {!wide && reduced && <div className="r6-k__intro">{words}</div>}
          <div className="r6-k__track" ref={track}>
            <div className="r6-k__stage" ref={stage}>
              <canvas
                ref={canvas}
                className="r6-k__gl"
                aria-label="A teak door alone in a pale studio, turning; then a row of doors that closes up into one wall, and five of them open onto the five things we sell: a log that opens to its grain, a carved door, a stack of plywood, a WPC door in the rain, and a board rising out of rice husk."
              />
              {(wide || !reduced) && (
                <div className="r6-k__title" ref={title}>
                  {words}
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
                    draggable={false}
                    onClick={go(i)}
                    onFocus={(e) => e.currentTarget.matches(':focus-visible') && visit.current(i)}
                    ref={(el) => void (links.current[i] = el)}
                  >
                    <span>
                      {s.name}
                      {!wide && <Arrow />}
                    </span>
                  </a>
                ))}
              </nav>
              {!wide && (
                <p className="r6-ticks" aria-hidden="true" ref={ticks}>
                  {SECTIONS.map((s) => (
                    <i key={s.page} />
                  ))}
                </p>
              )}
              {!wide && ended && (
                <button type="button" className="r6-again" onClick={() => replay.current()}>
                  Play again
                </button>
              )}
            </div>
          </div>
        </section>
      )}
      <Categories headed={headed} lead={reduced || flat} />
      <Making />
      <Room />
      <How />
      <Come />
      <End />
    </div>
  )
}

export const HomeStill = () => <Home inside="still" />
export const HomeDrawn = () => <Home inside="drawn" />
