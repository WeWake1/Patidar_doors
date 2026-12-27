/**
 * The Doors page's row: every door we have a clean picture of, standing on a stone terrace under a white pergola in a
 * real garden (a photographed sky, "Pretoria Gardens" from Poly Haven, CC0, both as the background and as the light the
 * doors reflect). The sun is the photograph's own sun, so the fins' stripes fall the way the sky says they should.
 *
 * It glides along the whole row and back by itself; drag, or the arrows, to walk it yourself; the door in front of you
 * is named, and a tap opens its page. Reduced motion: it stands still and the arrows step. pages/Doors.tsx owns the
 * words and the still picture this starts from (scripts/hero-stills.mjs renders it from this scene).
 */
import * as THREE from 'three'
import { GroundedSkybox } from 'three/examples/jsm/objects/GroundedSkybox.js'
import { contactShadow, createStage, DOOR_H, loadTexture, makeDoor } from './stage'

const SKY = '/images/sky'
const GAP = 1.05 // between two doors, m
const DECK = 0.12 // the terrace's height
const TURN = -0.44 // the panorama turned so its big trees stand behind the doors and its sun over your shoulder
// the panorama's sun (u 0.6, 52° up: (0.50, 0.79, 0.36)), turned with it
const SUN = new THREE.Vector3(0.5, 0.79, 0.36).applyAxisAngle(new THREE.Vector3(0, 1, 0), TURN).normalize()
const SPEED = 0.5 // m/s along the row when it glides by itself
const IDLE = 6 // s after a drag or a tap before it glides on again

export interface RowDoor {
  id: string
  /** its leaf, cut out, and that picture's size */
  src: string
  w: number
  h: number
}
export interface Row {
  /** one door along: -1 or 1 */
  step(d: number): void
  destroy(): void
}

export function startRow(o: {
  canvas: HTMLCanvasElement
  doors: RowDoor[]
  /** the door to stand in front of first */
  first: number
  wide: boolean
  reduced: boolean
  onFacing(i: number): void
  onOpen(i: number): void
}): Row {
  const { canvas: cv, doors, wide, reduced } = o
  const st = createStage(cv, { fov: wide ? 34 : 50, env: 'garden', glow: 0.75, exposure: 0.95, adapt: !wide })
  const { scene, camera, renderer } = st
  let live = true
  // the still picture stands until there is a garden with doors in it to take over: the sky, and the three doors in view
  let missing = 1 + doors.filter((_, i) => Math.abs(i - o.first) < 2).length
  const landed = () => {
    if (--missing || !live) return
    void st.warm().then(() => {
      if (!live) return
      st.hold(false)
      if (idleUntil === Infinity) idleUntil = now() + 2 // the picture stands a moment, then the walk begins
    })
  }
  st.hold(true)

  // where the doors stand: each leaf's width is its photograph's proportions at 2.1 m tall, known before it loads
  const widths = doors.map((d) => (DOOR_H * d.w) / d.h)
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

  // the garden: the panorama as the sky and the lawn (a ground-projected sphere); the reflections of it come baked
  scene.environmentRotation.y = TURN
  let sky: GroundedSkybox | null = null
  scene.background = new THREE.Color('#b9cde0') // until the sky lands
  loadTexture(`${SKY}/garden-2k.webp`, renderer)
    .then((t) => {
      if (!live) return t.dispose()
      landed()
      t.mapping = THREE.EquirectangularReflectionMapping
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
    .catch(landed)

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
  doors.forEach((d, i) => {
    const near = Math.abs(i - o.first) < 2
    loadTexture(d.src, renderer)
      .then((t) => {
        if (!live) return t.dispose()
        const g = makeDoor(t)
        g.add(contactShadow(g.userData.width as number, 0.45, 0.42))
        groups[i] = g
        g.position.set(xs[i], DECK, 0)
        scene.add(g)
        if (near) landed()
      })
      .catch(() => near && landed())
  })

  // moving along the row
  const Z = wide ? 6.4 : 4.7
  const LOOK_Y = DECK + (wide ? 1.2 : 1.12)
  let camX = xs[o.first]
  let target: number | null = null
  let idleUntil = Infinity // s; nothing moves by itself before this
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
  const step = (d: number) => {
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
    if (i >= 0) o.onOpen(i)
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
      o.onFacing(f)
    }
  })
  const destroy = () => {
    live = false
    cv.removeEventListener('pointerdown', onDown)
    cv.removeEventListener('pointermove', onMove)
    cv.removeEventListener('pointerup', onUp)
    cv.removeEventListener('pointercancel', onUp)
    cv.removeEventListener('pointerleave', onLeave)
    sky?.geometry.dispose()
    ;(sky?.material as THREE.MeshBasicMaterial | undefined)?.map?.dispose()
    st.destroy()
  }
  return { step, destroy }
}
