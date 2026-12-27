// PROTOTYPE round 6 · Doors. The owner: "the J hero at the starting initial page of the doors product page but with
// better background instead of just the white one and more doors and more paning across all the doors". So round 3's
// J, rebuilt as one long row: every clean door in the catalogue standing on a stone terrace under a white pergola,
// in a real garden (a photographed sky, CC0 "Pretoria Gardens" from Poly Haven, as the background and as the light the
// doors reflect). The sun is the photograph's own sun, so the fins' stripes fall the way the sky says they should.
// The camera glides along the whole row and back by itself; drag (or the arrows) to move along it yourself; the
// door in front of you is named, and a tap opens its page. Reduced motion: the camera stands still at the middle and
// the arrows step without gliding. Then every door, as a grid.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GroundedSkybox } from 'three/examples/jsm/objects/GroundedSkybox.js'
import type { Product } from '../../data/products'
import { isWide, prefersReduced } from '../lib/film'
import { cleanLeaf, coverOf, isDoor, priceLine, useProducts } from './data'
import { Arrow, CategoryArt } from './Icons'
import { href } from './nav'
import { Foot, Header, Visit } from './Shell'
import { contactShadow, createStage, DOOR_H, loadTexture, makeDoor } from './three'
import './r6.css'

const SKY = '/reboot/frames/r6/sky'
const GAP = 1.05 // between two doors, m
const DECK = 0.12 // the terrace's height
const TURN = -0.44 // the panorama turned so its big trees stand behind the doors and its sun over your shoulder
// the panorama's sun (u 0.6, 52° up: (0.50, 0.79, 0.36)), turned with it
const SUN = new THREE.Vector3(0.5, 0.79, 0.36).applyAxisAngle(new THREE.Vector3(0, 1, 0), TURN).normalize()
const SPEED = 0.5 // m/s along the row when it glides by itself
const IDLE = 6 // s after a drag or a tap before it glides on again

function DoorRow({ doors, wide, reduced }: { doors: Product[]; wide: boolean; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const step = useRef<(d: number) => void>(() => {})
  const [facing, setFacing] = useState(Math.floor((doors.length - 1) / 2))
  const ids = doors.map((d) => d.id).join(',')

  useEffect(() => {
    const cv = canvas.current
    if (!cv || !doors.length) return
    const st = createStage(cv, { fov: wide ? 34 : 50, room: false, exposure: 0.95 })
    const { scene, camera, renderer } = st
    let live = true

    // where the doors stand: each leaf's width is its photograph's proportions at 2.1 m tall, known before it loads
    const widths = doors.map((p) => {
      const l = cleanLeaf(p)
      return l ? (DOOR_H * l.w) / l.h : 0.95
    })
    const xs: number[] = []
    let run = 0
    widths.forEach((w, i) => {
      xs[i] = run + w / 2
      run += w + GAP
    })
    for (let i = 0; i < xs.length; i++) xs[i] -= (run - GAP) / 2
    const span = xs[xs.length - 1] - xs[0]
    const X0 = xs[0] - 3
    const X1 = xs[xs.length - 1] + 3

    // the garden: the panorama as the sky and the lawn (a ground-projected sphere), and as the reflections
    const pmrem = new THREE.PMREMGenerator(renderer)
    let env: THREE.WebGLRenderTarget | null = null
    let sky: GroundedSkybox | null = null
    scene.background = new THREE.Color('#b9cde0') // until the sky lands
    loadTexture(`${SKY}/garden-2k.webp`, renderer)
      .then((t) => {
        if (!live) return t.dispose()
        t.mapping = THREE.EquirectangularReflectionMapping
        env = pmrem.fromEquirectangular(t)
        scene.environment = env.texture
        scene.environmentIntensity = 0.75
        scene.environmentRotation.y = TURN
        sky = new GroundedSkybox(t, 1.7, 150)
        sky.position.set(0, 1.7, 2)
        sky.rotation.y = TURN
        scene.add(sky)
        scene.background = null
        if (!wide) return
        // computers: the sharper sky once the page has what it needs
        void loadTexture(`${SKY}/garden-4k.webp`, renderer).then((t4) => {
          if (!live || !sky) return t4.dispose()
          const m = sky.material as THREE.MeshBasicMaterial
          m.map = t4
          m.needsUpdate = true
          t.dispose()
        })
      })
      .catch(() => {})

    // the terrace, the pergola, the sun
    const stone = new THREE.MeshStandardMaterial({ color: '#e4ddd0', roughness: 0.78 })
    const white = new THREE.MeshStandardMaterial({ color: '#f4f2ed', roughness: 0.82 })
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, m = white) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      b.position.set(x, y, z)
      b.castShadow = true
      b.receiveShadow = true
      scene.add(b)
      return b
    }
    box(X1 - X0 + 4, DECK, 8.2, 0, DECK / 2, -0.2, stone)
    const ZB = -1.3 // the back beam, behind the doors
    const ZF = 3.4 // the front beam
    const TOP = DECK + 3.5
    box(X1 - X0, 0.3, 0.24, 0, TOP - 0.15, ZB)
    box(X1 - X0, 0.3, 0.24, 0, TOP - 0.15, ZF)
    // columns: behind every other gap at the back, and only every fourth at the front, where you stand
    for (let i = 0; i <= xs.length; i++) {
      const gx = i === 0 ? xs[0] - (widths[0] / 2 + GAP / 2) : xs[i - 1] + widths[i - 1] / 2 + GAP / 2
      if (i % 2 === 0) box(0.22, 3.5, 0.22, gx, DECK + 1.75, ZB)
      if (i % 4 === 0) box(0.22, 3.5, 0.22, gx, DECK + 1.75, ZF)
    }
    // the fins: one instanced mesh, every 45 cm
    const finCount = Math.ceil((X1 - X0) / 0.45)
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.24, ZF - ZB + 0.8), white, finCount)
    const m4 = new THREE.Matrix4()
    for (let i = 0; i < finCount; i++) fins.setMatrixAt(i, m4.makeTranslation(X0 + i * 0.45, TOP + 0.12, (ZF + ZB) / 2))
    fins.castShadow = true
    fins.receiveShadow = true
    scene.add(fins)

    const sun = new THREE.DirectionalLight('#fff3df', 3.2)
    sun.position.copy(SUN).multiplyScalar(26)
    sun.target.position.set(0, 0, 0)
    sun.castShadow = true
    const map = wide ? 4096 : 2048
    sun.shadow.mapSize.set(map, map)
    sun.shadow.bias = -0.0002
    sun.shadow.normalBias = 0.02
    const half = (X1 - X0) / 2 + 4
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: 9, bottom: -9, near: 4, far: 60 })
    scene.add(sun, sun.target)

    // the doors
    const groups: (THREE.Group | null)[] = doors.map(() => null)
    doors.forEach((p, i) => {
      const leaf = cleanLeaf(p)
      if (!leaf) return
      loadTexture(leaf.src, renderer)
        .then((t) => {
          if (!live) return t.dispose()
          const g = makeDoor(t)
          g.add(contactShadow(g.userData.width as number, 0.45, 0.42))
          groups[i] = g
          g.position.set(xs[i], DECK, 0)
          scene.add(g)
        })
        .catch(() => {})
    })

    // moving along the row
    const Z = wide ? 6.4 : 4.7
    const LOOK_Y = DECK + (wide ? 1.2 : 1.12)
    let camX = xs[Math.floor((xs.length - 1) / 2)]
    let target: number | null = null
    let idleUntil = 0
    let ph = 0 // the glide's phase: camX = first + span * (1 - cos ph) / 2
    let resync = true // the camera was moved by hand: pick the glide up from where it is
    let yaw = 0
    let yawT = 0
    let face = -1
    const nearest = (x: number) => {
      let best = 0
      xs.forEach((v, i) => {
        if (Math.abs(v - x) < Math.abs(xs[best] - x)) best = i
      })
      return best
    }
    const viewWidth = () => 2 * Z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
    const now = () => performance.now() / 1000
    step.current = (d: number) => {
      const i = Math.min(Math.max(nearest(target ?? camX) + d, 0), xs.length - 1)
      target = xs[i]
      idleUntil = now() + IDLE
      resync = true
      if (reduced) camX = target
    }
    let downX = -1
    let downCam = 0
    let moved = 0
    const onDown = (e: PointerEvent) => {
      downX = e.clientX
      downCam = camX
      moved = 0
      target = null
      idleUntil = now() + IDLE
      resync = true
      cv.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (downX >= 0) {
        const dx = e.clientX - downX
        moved = Math.max(moved, Math.abs(dx))
        camX = Math.min(Math.max(downCam - (dx / cv.clientWidth) * viewWidth(), xs[0]), xs[xs.length - 1])
        idleUntil = now() + IDLE
      } else if (e.pointerType === 'mouse') {
        const r = cv.getBoundingClientRect()
        yawT = -((e.clientX - r.left) / r.width - 0.5) * 0.16
      }
    }
    const ray = new THREE.Raycaster()
    const onUp = (e: PointerEvent) => {
      if (downX < 0) return
      downX = -1
      if (moved > 6) {
        target = xs[nearest(camX)] // settle on the door you dragged to
        return
      }
      // a tap: open the door under it
      const r = cv.getBoundingClientRect()
      ray.setFromCamera(
        new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1),
        camera,
      )
      const live3d = groups.filter((g): g is THREE.Group => !!g)
      const hit = ray.intersectObjects(live3d, true)[0]
      const i = hit ? groups.findIndex((g) => g === hit.object.parent) : -1
      if (i >= 0) window.location.href = href('door', doors[i].id)
    }
    const onLeave = () => {
      yawT = 0
    }
    cv.addEventListener('pointerdown', onDown)
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerup', onUp)
    cv.addEventListener('pointercancel', onUp)
    cv.addEventListener('pointerleave', onLeave)

    const look = new THREE.Vector3()
    st.run((dt) => {
      if (target !== null) {
        camX += (target - camX) * (reduced ? 1 : 1 - Math.exp(-dt * 3.2))
        if (Math.abs(target - camX) < 0.002) {
          camX = target
          target = null
        }
      } else if (!reduced && downX < 0 && now() > idleUntil && span > 0) {
        // by itself: the whole row and back, eased at the ends; picks up from wherever you left it, going the way
        // it was going
        if (resync) {
          const inv = Math.acos(Math.min(Math.max(1 - (2 * (camX - xs[0])) / span, -1), 1))
          ph = ph % (2 * Math.PI) > Math.PI ? 2 * Math.PI - inv : inv
          resync = false
        }
        ph += (dt * SPEED * Math.PI) / Math.max(span, 1)
        camX = xs[0] + (span * (1 - Math.cos(ph))) / 2
      }
      yaw += (yawT - yaw) * (1 - Math.exp(-dt * 3))
      camera.position.set(camX, DECK + 1.58, Z)
      look.set(camX + Math.sin(yaw) * Z, LOOK_Y, 0)
      camera.lookAt(look)
      const f = nearest(camX)
      if (f !== face) {
        face = f
        setFacing(f)
      }
    })
    return () => {
      live = false
      cv.removeEventListener('pointerdown', onDown)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerup', onUp)
      cv.removeEventListener('pointercancel', onUp)
      cv.removeEventListener('pointerleave', onLeave)
      sky?.geometry.dispose()
      ;(sky?.material as THREE.MeshBasicMaterial | undefined)?.map?.dispose()
      env?.dispose()
      pmrem.dispose()
      st.destroy()
    }
    // the row is rebuilt only when the set of doors changes, not on every catalogue refresh
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, wide, reduced])

  const d = doors[facing]
  return (
    <div className="r6-row3d">
      <canvas
        ref={canvas}
        className="r6-row3d__gl"
        aria-label={`${doors.length} doors in a row on a stone terrace under a white pergola, in a garden; sun through the pergola's fins falls in stripes across them.`}
      />
      <div className="r6-row3d__bar">
        <button type="button" className="r6-row3d__step" onClick={() => step.current(-1)} aria-label="Previous door">
          <Arrow back />
        </button>
        {d && (
          <a className="r6-row3d__label" href={href('door', d.id)}>
            <span className="r6-row3d__n">
              {String(facing + 1).padStart(2, '0')} / {String(doors.length).padStart(2, '0')}
            </span>
            <span className="r6-row3d__name">{d.name}</span>
            <Arrow />
          </a>
        )}
        <button type="button" className="r6-row3d__step" onClick={() => step.current(1)} aria-label="Next door">
          <Arrow />
        </button>
      </div>
    </div>
  )
}

export function DoorCard({ p }: { p: Product }) {
  const c = coverOf(p)
  return (
    <a className="r6-card" href={href('door', p.id)}>
      <span className="r6-card__pic">
        {c ? (
          <img src={c.src} srcSet={c.srcSet} sizes="(min-width: 901px) 25vw, 50vw" width={c.w} height={c.h} alt={c.alt} loading="lazy" />
        ) : (
          <span className="r6-card__none">
            <CategoryArt page="doors" />
            <span>Photo to come</span>
          </span>
        )}
      </span>
      <span className="r6-card__name">{p.name}</span>
      <span className="r6-card__price">{priceLine(p)}</span>
    </a>
  )
}

export function Doors() {
  const all = useProducts()
  const doors = all.filter(isDoor)
  const row = doors.filter((p) => cleanLeaf(p))
  const [wide] = useState(isWide)
  const [reduced] = useState(prefersReduced)
  return (
    <div className="rb r6 r6-doors" id="top">
      <Header current="doors" />
      <section className="r6-dhero" aria-labelledby="r6-doors-h">
        <div className="r6-dhero__copy">
          <h1 id="r6-doors-h" className="r6-title">
            Doors, in daylight.
          </h1>
          <p className="r6-sub">
            {row.length} of our doors in a row, in the sun. {wide ? 'Drag' : 'Swipe'} along them, or let it walk you
            past every one. Tap a door to open it.
          </p>
        </div>
        {row.length > 0 && <DoorRow doors={row} wide={wide} reduced={reduced} />}
      </section>
      <section className="r6-list" id="doors" aria-labelledby="r6-alldoors-h">
        <div className="r6-list__head">
          <h2 id="r6-alldoors-h" className="r6-h2">
            Every door.
          </h2>
          <p>
            {doors.length} designs, each made to measure for your doorway. Open one to set your size and see the price.
          </p>
        </div>
        <div className="r6-cards">
          {doors.map((p) => (
            <DoorCard key={p.id} p={p} />
          ))}
        </div>
      </section>
      <Visit title="Then come and see them for real." />
      <Foot note="the garden is a photographed sky (Poly Haven, CC0)" />
    </div>
  )
}
