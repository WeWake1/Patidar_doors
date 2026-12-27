/**
 * What is in the five rooms behind the home page's doors, one per category, in the categories' order. One matching
 * set (rendered by tools/render/r6/rooms.py: the same room and light, one thing in each). As its door opens, the
 * thing does one slow move and then rests; the rain alone goes on. Reduced motion shows the resting pictures.
 */
import * as THREE from 'three'
import { SECTIONS } from '../lib/links'
import { loadTexture } from './stage'
import type { View } from './ways'

const DIR = '/films'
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

export const makeRooms = (renderer: THREE.WebGLRenderer, reduced: boolean): Rooms =>
  reduced ? stills(renderer) : films(renderer)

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
