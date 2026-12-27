/**
 * The site's live 3D: one renderer, and a door built from a catalogue photograph.
 *
 * Only ever reached through a dynamic import (three/hero.ts, three/row.ts, pages/Nameplate.tsx): three.js is about
 * 180 kB gzipped, and no page waits for it. Each page paints its still picture first and the canvas takes its place.
 *
 * AgX tone mapping, soft shadows, reflections baked ahead (loadEnv). The loop sleeps while its canvas is off
 * screen, and `hold` stops the drawing while it goes on moving things on the page.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// a bitmap is unpacked away from the page, a plain <img> on it, in the middle of a frame. Safari before 17 and Firefox
// before 98 get the turning-over wrong: three's own GLTFLoader leaves the same ones out
const ua = navigator.userAgent
const safari = /^((?!chrome|android).)*safari/i.test(ua) ? Number(/Version\/(\d+)/.exec(ua)?.[1] ?? 0) : 99
const firefox = Number(/Firefox\/(\d+)/.exec(ua)?.[1] ?? 99)
const bitmaps = typeof createImageBitmap === 'function' && safari >= 17 && firefox >= 98
const loader = bitmaps
  ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })
  : new THREE.TextureLoader()
/** A picture by its URL (a leaf the client cropped in /admin lives in Supabase storage, not in public/). */
export async function loadTexture(src: string, renderer: THREE.WebGLRenderer, srgb = true): Promise<THREE.Texture> {
  const got = await loader.loadAsync(src)
  let t: THREE.Texture
  if (got instanceof THREE.Texture) t = got
  else {
    t = new THREE.Texture(got)
    t.flipY = false // the bitmap already is
    t.needsUpdate = true
  }
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = renderer.capabilities.getMaxAnisotropy()
  return t
}

/** The curve the baked reflections are stored by, and the brightest light in each: scripts/bake-reflections.mjs. */
export const ENV_MAX = { studio: 70, garden: 1 }
export const ENV_K = 32
/** What the doors reflect. three.js would make it in the browser at the start of every scene, and stop the page to do it. */
async function loadEnv(name: keyof typeof ENV_MAX): Promise<THREE.Texture> {
  const img = new Image()
  img.src = `/images/sky/${name}-env.webp`
  await img.decode()
  const { naturalWidth: w, naturalHeight: h } = img
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d', { willReadFrequently: true })
  if (!x) throw new Error('no canvas')
  x.drawImage(img, 0, 0)
  const top = Math.log2(1 + ENV_MAX[name] * ENV_K)
  const light = Uint16Array.from({ length: 256 }, (_, v) => THREE.DataUtils.toHalfFloat((2 ** ((v / 255) * top) - 1) / ENV_K))
  const px = x.getImageData(0, 0, w, h).data
  const half = new Uint16Array(px.length)
  for (let i = 0; i < px.length; i++) half[i] = light[px[i]] // Uint16Array.from() is ten times slower
  const t = new THREE.DataTexture(
    half,
    w,
    h,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
    THREE.CubeUVReflectionMapping as THREE.Mapping, // made already: three uses it as it is
    THREE.ClampToEdgeWrapping,
    THREE.ClampToEdgeWrapping,
    THREE.LinearFilter,
    THREE.LinearFilter,
  )
  t.needsUpdate = true
  return t
}

export interface Stage {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  /** `frame(dt, t)` runs every animation frame while the canvas is on screen; `after()` right after the render */
  run(frame: (dt: number, t: number) => void, after?: () => void): void
  /** true: keep calling frame, stop rendering */
  hold(on: boolean): void
  /**
   * Has the graphics card make the scene's shaders in the background, and resolves when it could be drawn without waiting
   * for them. Await it before the first drawing: a program drawn before it is ready stops the whole page until it is, and
   * a slow phone stood still for a second and a half that way.
   */
  warm(): Promise<void>
  destroy(): void
}

export function createStage(
  canvas: HTMLCanvasElement,
  /** `adapt`: a phone that cannot keep up gets fewer pixels rather than fewer frames */
  opts: { fov?: number; background?: string; env?: keyof typeof ENV_MAX; glow?: number; exposure?: number; adapt?: boolean } = {},
): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.AgXToneMapping
  renderer.toneMappingExposure = opts.exposure ?? 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.debug.checkShaderErrors = import.meta.env.DEV // asking whether a program is good also waits for it
  const scene = new THREE.Scene()
  if (opts.background) scene.background = new THREE.Color(opts.background)
  scene.environmentIntensity = opts.glow ?? 0.55
  const env = loadEnv(opts.env ?? 'studio').then(
    (t) => {
      if (gone) t.dispose()
      else scene.environment = t
    },
    () => {}, // duller doors, and nothing worse
  )
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 30, 1, 0.05, 400)
  let raf = 0
  let visible = true
  let held = false
  let last = performance.now()
  let pace = 1 / 60 // s a frame takes, evened out
  let slow = 0
  let gone = false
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
      if (opts.adapt) {
        pace += (dt - pace) * 0.06
        slow = pace > 1 / 42 ? slow + 1 : 0
        const dpr = renderer.getPixelRatio()
        if (slow > 40 && dpr > 1) {
          renderer.setPixelRatio(Math.max(dpr * 0.8, 1))
          slow = -30
        }
      }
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
    warm: async () => {
      await env // it is part of every shader
      if (gone) return
      renderer.compile(scene, camera)
      await new Promise<void>((ok) => {
        // three's own compileAsync does this too, but throws if the page is left meanwhile
        const look = () => {
          if (gone) return
          if (renderer.info.programs?.every((p) => (p as unknown as { isReady(): boolean }).isReady())) ok()
          else window.setTimeout(look, 16)
        }
        look()
      })
    },
    destroy() {
      gone = true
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
      scene.environment?.dispose()
      renderer.dispose() // the context stays with the canvas: StrictMode's second mount gets it back
    },
  }
}

/** A door's photograph, cut out to its own edges (scripts/build-leaves.mjs). */
export const loadLeaf = (id: string, renderer: THREE.WebGLRenderer) => loadTexture(`/images/leaves/${id}.webp`, renderer)

// oiled teak for the edges: a little canvas of streaks, enough that a slab edge doesn't read as plastic
let edgeTex: THREE.CanvasTexture | null = null
function teakEdge() {
  if (edgeTex) return edgeTex
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = '#8a5b35'
  g.fillRect(0, 0, 64, 512)
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${Math.random() < 0.5 ? '60,35,18' : '170,120,75'},${0.15 + Math.random() * 0.25})`
    g.lineWidth = Math.random() * 1.6 + 0.3
    const x = Math.random() * 64
    g.beginPath()
    g.moveTo(x, 0)
    g.bezierCurveTo(x + Math.random() * 6 - 3, 170, x + Math.random() * 6 - 3, 340, x + Math.random() * 4 - 2, 512)
    g.stroke()
  }
  edgeTex = new THREE.CanvasTexture(c)
  edgeTex.colorSpace = THREE.SRGBColorSpace
  return edgeTex
}

export const DOOR_H = 2.1
export const DOOR_T = 0.045

/** A door: origin at the middle of its bottom edge, face toward +Z. */
export function makeDoor(face: THREE.Texture): THREE.Group {
  const img = face.image as { width: number; height: number }
  const w = DOOR_H * (img.width / img.height)
  const geo = new RoundedBoxGeometry(w, DOOR_H, DOOR_T, 2, 0.003)
  // RoundedBoxGeometry has one group; split the faces by normal: +Z face gets the photo, -Z the same photo
  // mirrored (a door has two faces), the rest teak edge
  geo.clearGroups()
  const pos = geo.attributes.position
  const nrm = geo.attributes.normal
  const uv = geo.attributes.uv
  // RoundedBoxGeometry comes non-indexed in this version of three: every three vertices are a triangle either way
  const idx = geo.index
  const vert = (i: number) => (idx ? idx.getX(i) : i)
  const tris = idx ? idx.count : pos.count
  const groups: number[][] = [[], [], []]
  for (let i = 0; i < tris; i += 3) {
    const a = vert(i)
    const b = vert(i + 1)
    const c = vert(i + 2)
    const nz = (nrm.getZ(a) + nrm.getZ(b) + nrm.getZ(c)) / 3
    groups[nz > 0.7 ? 0 : nz < -0.7 ? 1 : 2].push(a, b, c)
  }
  for (let i = 0; i < pos.count; i++) {
    // planar UVs from position: the photo spans the face exactly
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / DOOR_H + 0.5)
  }
  const all = [...groups[0], ...groups[1], ...groups[2]]
  geo.setIndex(all)
  geo.addGroup(0, groups[0].length, 0)
  geo.addGroup(groups[0].length, groups[1].length, 1)
  geo.addGroup(groups[0].length + groups[1].length, groups[2].length, 2)
  const front = new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.22 })
  const back = front.clone()
  const edge = new THREE.MeshStandardMaterial({ map: teakEdge(), roughness: 0.55 })
  const mesh = new THREE.Mesh(geo, [front, back, edge])
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.position.y = DOOR_H / 2
  const g = new THREE.Group()
  g.add(mesh)
  g.userData.width = w
  return g
}

/** A soft dark blob to stand a door on: contact shadows cheaper and softer than any shadow map. */
export function contactShadow(width: number, depth = 0.5, opacity = 0.5): THREE.Mesh {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 64
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(64, 32, 4, 64, 32, 62)
  grd.addColorStop(0, `rgba(0,0,0,${opacity})`)
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.scale(1, 0.5)
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.5, depth),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.002
  return m
}

export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
export const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
