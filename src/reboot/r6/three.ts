// PROTOTYPE round 6: round 3's live-3D stage (r3/doors3d.ts), with what the round-6 pages add to it: a way to skip
// the studio reflections (the doors page lights its doors from a photographed sky instead), a hook that runs right
// after each render (the home page copies the finished picture to two canvases to saw it open), and a hold that
// stops drawing while the loop goes on moving things on the page. Doors, leaves and shadows are round 3's.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export { contactShadow, clamp01, ease, loadLeaf, makeDoor, DOOR_H } from '../r3/doors3d'

const loader = new THREE.TextureLoader()
/** A picture by its URL (a leaf the client cropped in /admin lives in Supabase storage, not in public/). */
export function loadTexture(src: string, renderer: THREE.WebGLRenderer, srgb = true): Promise<THREE.Texture> {
  return new Promise((ok, no) =>
    loader.load(
      src,
      (t) => {
        if (srgb) t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = renderer.capabilities.getMaxAnisotropy()
        ok(t)
      },
      undefined,
      no,
    ),
  )
}

export interface Stage {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  /** `frame(dt, t)` runs every animation frame while the canvas is on screen; `after()` right after the render */
  run(frame: (dt: number, t: number) => void, after?: () => void): void
  /** true: keep calling frame, stop rendering */
  hold(on: boolean): void
  destroy(): void
}

export function createStage(
  canvas: HTMLCanvasElement,
  opts: { fov?: number; background?: string; room?: boolean; exposure?: number } = {},
): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.AgXToneMapping
  renderer.toneMappingExposure = opts.exposure ?? 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  if (opts.background) scene.background = new THREE.Color(opts.background)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = opts.room === false ? null : pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  if (env) {
    scene.environment = env
    scene.environmentIntensity = 0.55
  }
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 30, 1, 0.05, 400)
  let raf = 0
  let visible = true
  let held = false
  let last = performance.now()
  let frame: ((dt: number, t: number) => void) | null = null
  let after: (() => void) | null = null
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()
  const tick = (now: number) => {
    raf = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    frame?.(dt, now / 1000)
    if (!held) {
      renderer.render(scene, camera)
      canvas.classList.add('is-ready')
      after?.()
    }
    if (visible) raf = requestAnimationFrame(tick)
  }
  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting)
    if (visible && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  })
  io.observe(canvas)
  return {
    renderer,
    scene,
    camera,
    run(f, a) {
      frame = f
      after = a ?? null
      if (!raf) raf = requestAnimationFrame(tick)
    },
    hold(on) {
      held = on
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        mats.forEach((x) => {
          ;(x as THREE.MeshStandardMaterial).map?.dispose()
          x.dispose()
        })
      })
      env?.dispose()
      pmrem.dispose()
      renderer.dispose() // the context stays with the canvas: StrictMode's second mount gets it back
    },
  }
}
