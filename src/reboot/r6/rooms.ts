// PROTOTYPE round 6 · what is in the five rooms behind the home page's doors, one per category, in the categories'
// order. One matching set (tools/render/r6/rooms.py: the same room and light, one thing in each), shown three ways,
// for the owner to choose between ("either a stagnant image or a small vid or animation ... or just show them all",
// 26 Dec 2026):
//   film    as its door opens, the thing does one slow move and then rests (the rain alone goes on)
//   still   the picture the film rests on
//   drawn   the category's line drawing, drawing itself on a wall of the room's colour
// Reduced motion shows the resting picture, or the finished drawing, whichever set it is.
import * as THREE from 'three'
import { SECTIONS } from './nav'
import { loadTexture } from './three'
import type { View } from './ways'

export type Inside = 'film' | 'still' | 'drawn'

const DIR = '/reboot/films/r6'
const LATE = 2600 // ms a film may keep an open door waiting before the resting picture stands in for it

export interface Rooms {
  views: View[]
  /** resolves when every room has something to show */
  ready: Promise<unknown>
  /** start fetching a room's film, before its door opens */
  load(i: number): void
  /** its door is opening (true) or shut again (false) */
  show(i: number, on: boolean): void
  /** hold a room that is out of sight, or all of them */
  rest(i: number, on: boolean): void
  /** once a frame; true while any picture is moving */
  tick(now: number): boolean
  destroy(): void
}

const blank = (): View => ({ a: { value: null }, b: { value: null }, k: { value: 0 } })

export function makeRooms(renderer: THREE.WebGLRenderer, inside: Inside, reduced: boolean): Rooms {
  if (inside === 'drawn') return drawn(reduced)
  return inside === 'film' && !reduced ? films(renderer) : stills(renderer)
}

const pic = (renderer: THREE.WebGLRenderer, i: number, which: 'first' | 'last') =>
  loadTexture(`${DIR}/room-${SECTIONS[i].page}-${which}.webp`, renderer, false)

function stills(renderer: THREE.WebGLRenderer): Rooms {
  const views = SECTIONS.map(blank)
  return {
    views,
    ready: Promise.all(views.map((v, i) => pic(renderer, i, 'last').then((t) => void (v.a.value = t)).catch(() => {}))),
    load() {},
    show() {},
    rest() {},
    tick: () => false,
    destroy: () => views.forEach((v) => v.a.value?.dispose()),
  }
}

function films(renderer: THREE.WebGLRenderer): Rooms {
  const set = SECTIONS.map((s) => ({
    view: blank(),
    loop: s.page === 'wpc', // rain goes on
    first: null as THREE.Texture | null,
    last: null as THREE.Texture | null,
    tex: null as THREE.VideoTexture | null,
    video: null as HTMLVideoElement | null,
    on: 0, // when its door began to open; 0: shut
    refused: false, // no film for this one (autoplay refused, too slow, failed): the resting picture instead
    held: false,
  }))
  type Room = (typeof set)[number]
  let live = true
  const ready = Promise.all(
    set.map((r, i) =>
      pic(renderer, i, 'first')
        .then((t) => {
          if (!live) return t.dispose()
          r.first = t
          r.view.a.value ??= t
        })
        .catch(() => {}),
    ),
  )
  const refuse = (r: Room, i: number) => {
    if (r.refused || !live) return
    r.refused = true
    r.video?.pause()
    pic(renderer, i, 'last')
      .then((t) => {
        if (!live) return t.dispose()
        r.last = t
        r.view.b.value = t
      })
      .catch(() => {})
  }
  const swap = (r: Room) => {
    if (!live || !r.video || r.refused || !r.on) return
    r.tex ??= new THREE.VideoTexture(r.video)
    r.tex.needsUpdate = true // this picture now: left to itself it waits for the film's next, and shows black until then
    r.view.a.value = r.tex
  }
  const start = (r: Room, i: number) => {
    const v = r.video
    if (!v || r.refused || r.held) return
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => swap(r))
    else v.addEventListener('timeupdate', () => swap(r), { once: true })
    v.play().catch((e: DOMException) => e.name === 'NotAllowedError' && refuse(r, i)) // a phone saving its battery
  }
  const load = (i: number) => {
    const r = set[i]
    if (r.video) return
    const v = document.createElement('video')
    v.muted = true
    v.loop = r.loop
    v.playsInline = true
    v.preload = 'auto'
    v.addEventListener('error', () => refuse(r, i))
    v.src = `${DIR}/room-${SECTIONS[i].page}.mp4`
    r.video = v
  }
  return {
    views: set.map((r) => r.view),
    ready,
    load,
    show(i, on) {
      const r = set[i]
      if (on === !!r.on) return
      if (on) {
        load(i)
        r.on = performance.now()
        start(r, i)
      } else {
        r.on = 0
        r.view.k.value = 0
        r.view.a.value = r.first
        if (r.video) {
          r.video.pause()
          r.video.currentTime = 0
        }
      }
    },
    rest(i, on) {
      const r = set[i]
      if (r.held === on) return
      r.held = on
      if (!r.on || !r.video || r.refused) return
      if (on) r.video.pause()
      else if (!r.video.ended) start(r, i)
    },
    tick(now) {
      let moving = false
      set.forEach((r, i) => {
        if (!r.on) return
        const v = r.video
        if (!r.refused && !r.held && r.view.a.value !== r.tex && now - r.on > LATE) refuse(r, i)
        if (r.refused && r.last && r.view.k.value < 1) {
          r.view.k.value = Math.min(r.view.k.value + 0.04, 1)
          moving = true
        } else if (v && !v.paused && !v.ended && !r.refused) moving = true
      })
      return moving
    },
    destroy() {
      live = false
      set.forEach((r) => {
        r.video?.pause()
        r.video?.removeAttribute('src')
        r.video?.load()
        r.tex?.dispose()
        r.first?.dispose()
        r.last?.dispose()
      })
    },
  }
}

// ------------------------------------------------------------------ drawn
// each room's two tones, the shaded wall and the band of sun, sampled from its render
const TONES = [
  ['#1c261e', '#435340'],
  ['#5e2513', '#b05033'],
  ['#2b4247', '#64807a'],
  ['#171b1d', '#4a4b48'],
  ['#371d24', '#75424a'],
]
const W = 640
const H = 1216
const DRAW_MS = 1700

function drawn(reduced: boolean): Rooms {
  const set = SECTIONS.map((_, i) => {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const tex = new THREE.CanvasTexture(c)
    const view = blank()
    view.a.value = tex
    // the drawings are the categories list's own, further down this page (Icons.tsx)
    const paths = [...document.querySelectorAll<SVGPathElement>(`.r6-cats__list li:nth-child(${i + 1}) .r6-art path`)].map(
      (p) => ({
        p: new Path2D(p.getAttribute('d') ?? ''),
        long: p.getTotalLength(),
        wide: p.classList.contains('r6-dots') ? 5 : p.classList.contains('r6-ink-accent') ? 3.6 : 2.2,
      }),
    )
    return { g: c.getContext('2d'), tex, view, paths, i, on: 0, k: -1 }
  })
  const paint = (r: (typeof set)[number], k: number) => {
    const g = r.g
    if (!g || r.k === k) return
    r.k = k
    const [dark, sun] = TONES[r.i]
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = dark
    g.fillRect(0, 0, W, H)
    g.fillStyle = sun
    g.beginPath() // the sun lies across it as in the films, flat
    g.moveTo(450, 0)
    g.lineTo(W, 0)
    g.lineTo(W, 1060)
    g.lineTo(0, H)
    g.lineTo(0, 1090)
    g.lineTo(450, 985)
    g.fill()
    g.setTransform(3.9, 0, 0, 3.9, W / 2 - 60 * 3.9, 560 - 60 * 3.9)
    g.strokeStyle = '#fff'
    g.lineCap = 'round'
    g.lineJoin = 'round'
    r.paths.forEach((s, n) => {
      const part = Math.min(Math.max(k * 1.5 - (n / Math.max(r.paths.length, 1)) * 0.5, 0), 1)
      if (!part) return
      g.lineWidth = s.wide
      g.setLineDash(s.wide === 5 ? [] : [s.long * part, s.long])
      g.globalAlpha = s.wide === 5 ? part : 1 // dots have no length to draw on
      g.stroke(s.p)
      g.globalAlpha = 1
    })
    r.tex.needsUpdate = true
  }
  set.forEach((r) => paint(r, reduced ? 1 : 0))
  return {
    views: set.map((r) => r.view),
    ready: Promise.resolve(),
    load() {},
    show(i, on) {
      if (reduced || on === !!set[i].on) return
      set[i].on = on ? performance.now() : 0
      if (!on) paint(set[i], 0)
    },
    rest() {},
    tick(now) {
      let moving = false
      set.forEach((r) => {
        if (!r.on || r.k === 1) return
        const u = Math.min((now - r.on) / DRAW_MS, 1)
        paint(r, u === 1 ? 1 : 1 - (1 - u) ** 2)
        moving = true
      })
      return moving
    },
    destroy: () => set.forEach((r) => r.tex.dispose()),
  }
}
