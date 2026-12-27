// PROTOTYPE round 6 · the home page's doorways. A door of the lineup gets a frame that slides out from behind it as
// the row closes up; five of them also swing inward onto a room (rooms.ts says what is in it). The room is a picture
// hung FAR behind the wall, rendered from where the page's own camera stands (tools/render/r6/rooms.py), so its floor
// carries on from the studio's and it slides past the frame as you walk by.
import * as THREE from 'three'
import { DOOR_H, makeDoor } from './three'

const DEEP = 1.1 // the hollow behind the doorway, m: a leaf standing open fits inside it
const FRAME = 0.04 // the frame's face, m
// the picture, as rooms.py frames it: how far behind the wall it hangs, and its size there, m
export const FAR = 1.6
export const VIEW_W = 1.4112
export const VIEW_H = 2.6208

/** What a doorway shows: picture `a`, giving way to picture `b` as `k` goes from 0 to 1. */
export interface View {
  a: { value: THREE.Texture | null }
  b: { value: THREE.Texture | null }
  k: { value: number }
}

export interface Way {
  /** where it stands: its own middle, at the floor */
  group: THREE.Group
  width: number
  /** 0..1: the frame slides out from behind the leaf */
  frame(k: number): void
  /** 0..1: the leaf swings inward */
  open(k: number): void
  /** where to stand to see the room square on; from anywhere else it slides behind the frame. Before open() */
  see(ref: THREE.Vector3): void
}

const stud = new THREE.BoxGeometry(1, 1, 1)
const paint = new THREE.MeshStandardMaterial({ color: '#f3f2ef', roughness: 0.7 })

/** `room`: what is behind it; none for a door that stays shut. */
export function makeWay(leaf: THREE.Texture, room?: View): Way {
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
  // there are no walls to see, only the room, and yet they hide the next doorway's open leaf
  let full = 1.53 // how far the leaf swings
  let view: THREE.ShaderMaterial | null = null
  let hollow: THREE.Mesh | null = null
  if (room) {
    view = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        a: room.a,
        b: room.b,
        k: room.k,
        mid: { value: new THREE.Vector2() }, // the middle of the picture, on its own plane
        size: { value: new THREE.Vector2(1, 1) },
        door: { value: new THREE.Vector3(0, w, DOOR_H) },
      },
      vertexShader: `varying vec3 vP;
        void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
      // the picture's own colours, untouched by the studio's tone mapping; a touch darker just inside the frame
      fragmentShader: `varying vec3 vP; uniform sampler2D a, b; uniform float k; uniform vec2 mid, size; uniform vec3 door;
        void main(){
          vec3 ray = vP - cameraPosition;
          vec2 q = cameraPosition.xy + ray.xy * ((-${FAR.toFixed(2)} - cameraPosition.z) / ray.z);
          vec2 p = (q - mid) / size + 0.5;
          p = 1.0 - abs(1.0 - mod(p, 2.0)); // seen from far to one side it runs out: carry on mirrored, not smeared
          p = clamp(p, vec2(0.004, 0.002), vec2(0.996, 0.998));
          float shade = 1.0;
          if (cameraPosition.z > 0.3) {
            vec2 o = cameraPosition.xy + ray.xy * (-cameraPosition.z / ray.z); // where the ray enters the doorway
            vec2 e = vec2(min(o.x - door.x, door.x - o.x) + door.y * 0.5, door.z - o.y);
            shade = mix(0.72, 1.0, smoothstep(-0.02, 0.09, min(e.x, e.y + 0.03)));
          }
          vec3 c = texture2D(a, p).rgb;
          if (k > 0.0) c = mix(c, texture2D(b, p).rgb, k);
          gl_FragColor = vec4(c * shade, 1.0);
        }`,
    })
    hollow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.008, DOOR_H, DEEP), view) // just outside the frame's inner faces
    hollow.position.set(0, DOOR_H / 2 + 0.004, -DEEP / 2)
    hollow.visible = false
    group.add(hollow)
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
      if (hollow) hollow.visible = k > 0.001
      hinge.rotation.y = k * full
    },
    see(ref) {
      if (!view) return
      const x = group.position.x
      const t = FAR / ref.z
      const u = view.uniforms
      u.door.value.x = x
      full = 1.53 + Math.atan((ref.x - x) / ref.z) // so from `ref` every open leaf shows the same sliver, none hides its room
      // framed for `ref`: from there the doorway sits in the middle of the picture, which always covers it
      u.mid.value.set(x + (x - ref.x) * t, DOOR_H / 2 + (DOOR_H / 2 - ref.y) * t)
      const s = Math.max((DOOR_H * (1 + t) * 1.02) / VIEW_H, (w * (1 + t) * 1.04) / VIEW_W)
      u.size.value.set(VIEW_W * s, VIEW_H * s)
    },
  }
}
