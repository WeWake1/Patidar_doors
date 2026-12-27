// KEPT AS JUDGED for HomeWays.tsx (26 Dec 2026); the home page's doorways are ways.ts and rooms.ts now.
// PROTOTYPE round 6 · the home page's doorways. A door of the lineup gets a frame that slides out from behind it as
// the row closes up; five of them also swing inward onto one of the site's own pages, moving: the whole opening is a
// window onto a view that stands well behind the wall, so it slides past the frame as you do. The five views are one film (reboot/films/r6/ways-*, tools/render/r6/doorways.sh),
// side by side in the categories' order: one video to decode, one texture to upload.
import * as THREE from 'three'
import { DOOR_H, loadTexture, makeDoor } from './three'

const DIR = '/reboot/films/r6'
const DEEP = 1.1 // the hollow behind the doorway, m: a leaf standing open fits inside it
const FRAME = 0.04 // the frame's face, m
const LOOSE = 1.16 // the view is a little bigger than its doorway, so it can slide as you pass
const TILE = 432 / 960

export interface Way {
  /** where it stands: its own middle, at the floor */
  group: THREE.Group
  width: number
  /** 0..1: the frame slides out from behind the leaf */
  frame(k: number): void
  /** 0..1: the leaf swings inward */
  open(k: number): void
  /** where to stand to see the view square on; from anywhere else it slides behind the frame */
  see(ref: THREE.Vector3): void
}

const stud = new THREE.BoxGeometry(1, 1, 1)
const paint = new THREE.MeshStandardMaterial({ color: '#f3f2ef', roughness: 0.7 })

/** `far`: how far behind the wall the view seems to stand, m. `tile`: which of the film's five views it is; none for a
    door that stays shut. */
export function makeWay(leaf: THREE.Texture, map: { value: THREE.Texture | null }, far: number, tile?: number): Way {
  const door = makeDoor(leaf)
  const w = door.userData.width as number
  // less varnish than K's: from across the room the studio's lights lie flat on the faces and turn them to milk
  door.traverse((o) => {
    const mats = (o as THREE.Mesh).material
    if (Array.isArray(mats))
      mats.forEach((m) => {
        if (m instanceof THREE.MeshPhysicalMaterial) {
          m.clearcoat = 0.12
          m.specularIntensity = 0.5
        }
      })
  })
  const group = new THREE.Group()
  const hinge = new THREE.Group()
  hinge.position.x = -w / 2
  door.position.x = w / 2
  hinge.add(door)
  group.add(hinge)

  const sides = [-1, 1].map((s) => {
    const m = new THREE.Mesh(stud, paint)
    m.scale.set(FRAME, DOOR_H, 0.12)
    m.userData.s = s
    return m
  })
  const head = new THREE.Mesh(stud, paint)
  head.scale.set(w, FRAME, 0.12)
  const trim = new THREE.Group()
  trim.add(...sides, head)
  trim.visible = false
  group.add(trim)

  // the hollow: a box seen from inside, every wall of it painted with what the eye would see straight through it. So
  // there are no walls to see, only the view, and yet they hide the next doorway's open leaf
  let view: THREE.ShaderMaterial | null = null
  let room: THREE.Mesh | null = null
  if (tile !== undefined) {
    const a = w / DOOR_H
    view = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        map,
        tile: { value: tile },
        far: { value: far },
        mid: { value: new THREE.Vector2() }, // the middle of the view, on its own plane
        size: { value: new THREE.Vector2(1, 1) },
        door: { value: new THREE.Vector3(0, w, DOOR_H) },
        // cover: the narrower of the two fills, the other is cropped
        fit: { value: new THREE.Vector2(Math.min(a / TILE, 1), Math.min(TILE / a, 1)) },
      },
      vertexShader: `varying vec3 vP;
        void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
      // the film's own colours, untouched by the studio's tone mapping; a touch darker just inside the frame
      fragmentShader: `varying vec3 vP; uniform sampler2D map; uniform float tile, far; uniform vec2 mid, size, fit;
        uniform vec3 door;
        void main(){
          vec3 ray = vP - cameraPosition;
          vec2 q = cameraPosition.xy + ray.xy * ((-far - cameraPosition.z) / ray.z);
          vec2 p = (q - mid) / size * fit + 0.5;
          p = 1.0 - abs(1.0 - mod(p, 2.0)); // seen from far to one side it runs out: carry on mirrored, not smeared
          p = clamp(p, vec2(0.004, 0.002), vec2(0.996, 0.998));
          float shade = 1.0;
          if (cameraPosition.z > 0.3) {
            vec2 o = cameraPosition.xy + ray.xy * (-cameraPosition.z / ray.z); // where the ray enters the doorway
            vec2 e = min(vec2(o.x - door.x, o.y) + vec2(door.y * 0.5, 0.0), vec2(door.x - o.x, door.z - o.y) + vec2(door.y * 0.5, 0.0));
            shade = mix(0.72, 1.0, smoothstep(-0.02, 0.09, min(e.x, e.y + 0.03)));
          }
          gl_FragColor = vec4(texture2D(map, vec2((tile + p.x) / 5.0, p.y)).rgb * shade, 1.0);
        }`,
    })
    room = new THREE.Mesh(new THREE.BoxGeometry(w + 0.008, DOOR_H, DEEP), view) // just outside the frame's inner faces
    room.position.set(0, DOOR_H / 2 + 0.004, -DEEP / 2)
    room.visible = false
    group.add(room)
  }

  return {
    group,
    width: w,
    frame(k) {
      trim.visible = k > 0.001
      sides.forEach((m) => m.position.set(m.userData.s * (w / 2 + (k - 0.5) * FRAME), DOOR_H / 2, -0.06))
      head.position.set(0, DOOR_H + (k - 0.5) * FRAME, -0.06)
      head.scale.x = w + 2 * k * FRAME
    },
    open(k) {
      if (room) room.visible = k > 0.001
      hinge.rotation.y = k * 1.53
    },
    see(ref) {
      if (!view) return
      const x = group.position.x
      const y = DOOR_H / 2
      const t = far / ref.z
      const u = view.uniforms
      u.door.value.x = x
      // framed for `ref`: from there the doorway shows the whole view but its loose edges
      u.mid.value.set(x + (x - ref.x) * t, y + (y - ref.y) * t)
      u.size.value.set(w * (1 + t) * LOOSE, DOOR_H * (1 + t) * LOOSE)
    },
  }
}

/** The five views: the still first, then the film once it is really playing. Refused autoplay keeps the still. */
export function waysFilm(renderer: THREE.WebGLRenderer, wide: boolean, reduced: boolean) {
  const map: { value: THREE.Texture | null } = { value: null }
  const set = wide ? 'desk' : 'phone'
  let video: HTMLVideoElement | null = null
  let tex: THREE.VideoTexture | null = null
  let still: THREE.Texture | null = null
  let live = true
  const ready = loadTexture(`${DIR}/ways-${set}-${reduced ? 'still' : 'first'}.webp`, renderer, false)
    .then((t) => {
      if (!live) return t.dispose()
      still = t
      map.value ??= t
    })
    .catch(() => {})
  /** start fetching it, before it is needed */
  const load = () => {
    if (video || reduced) return
    video = document.createElement('video')
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = `${DIR}/ways-${set}.mp4`
    video.addEventListener(
      'playing',
      () => {
        if (!live || !video) return
        tex = new THREE.VideoTexture(video)
        map.value = tex
      },
      { once: true },
    )
  }
  return {
    map,
    ready,
    load,
    play(on: boolean) {
      if (on) load()
      if (!video) return
      if (on && video.paused) void video.play().catch(() => {})
      else if (!on && !video.paused) video.pause()
    },
    rewind() {
      if (video) video.currentTime = 0
    },
    destroy() {
      live = false
      video?.pause()
      video?.removeAttribute('src')
      video?.load()
      tex?.dispose()
      still?.dispose()
    },
  }
}
