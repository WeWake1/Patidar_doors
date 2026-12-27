// PROTOTYPE round 6 · "The door makes the room": one doorway in a sunlit wall (tools/render/r6/doorroom.py), and any door
// in the catalogue can stand in it. The room is a picture whose door is blank; the doors are the catalogue's own cut-outs,
// side by side in a strip behind the opening, multiplied by the light that fell on the blank one. Changing the door is the
// phone's own sideways scroll inside the opening (it snaps to one door), so nothing here runs while a finger is down; the
// row of small doors and the arrows move the same strip. It moves once by itself, to show that it can.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { prefersReduced } from '../lib/film'
import { cleanLeaf, doorsOf, priceLine, useProducts } from './data'
import { Arrow } from './Icons'
import { href } from './nav'

const DIR = '/reboot/frames/r6'
const WIDE = '(min-width: 901px), (orientation: landscape)' // where the wide picture is used (home.css says the same)
const GAP = 10 // px between two doors in the strip (home.css, .r6-room__strip)
/** The order they come in: a calm one the hero has not shown, then carved and plain by turns. */
const FIRST = ['membrane-door', 'mahagony-ab-door', 'wpc-cnc-door', 'honne-ab-door', 'korean-membrane-door', 'teak-osc-2nds']

export function Room() {
  const all = useProducts()
  const doors = useMemo(() => {
    const at = (id: string) => (FIRST.includes(id) ? FIRST.indexOf(id) : FIRST.length)
    return doorsOf(all)
      .filter(cleanLeaf)
      .sort((a, b) => at(a.id) - at(b.id))
  }, [all])
  const box = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const small = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  const [i, setI] = useState(0)
  const [reduced] = useState(prefersReduced)
  const n = doors.length
  const door = doors[Math.min(i, n - 1)]

  const go = (to: number) => {
    const el = strip.current
    if (!el) return
    el.scrollTo({ left: Math.min(Math.max(to, 0), n - 1) * (el.clientWidth + GAP), behavior: reduced ? 'auto' : 'smooth' })
  }
  const pick = (to: number) => {
    touched.current = true
    go(to)
  }
  /** With a keyboard: left and right on the door itself change it, and stay on it. */
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    e.stopPropagation() // the prototype bar turns its own pages with these keys
    const all = [...e.currentTarget.children] as HTMLElement[]
    const to = all.indexOf(document.activeElement as HTMLElement) + step
    if (!all[to]) return
    pick(to)
    all[to].focus({ preventScroll: true })
  }

  // which door is standing in the opening
  useEffect(() => {
    const el = strip.current
    if (!el) return
    const at = () => setI(Math.round(el.scrollLeft / (el.clientWidth + GAP)))
    const hand = () => (touched.current = true)
    el.addEventListener('scroll', at, { passive: true })
    el.addEventListener('pointerdown', hand)
    return () => {
      el.removeEventListener('scroll', at)
      el.removeEventListener('pointerdown', hand)
    }
  }, [])

  // its small picture stays in view in the row underneath
  useEffect(() => {
    const row = small.current
    const b = row?.children[i] as HTMLElement | undefined
    if (row && b) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' })
  }, [i, reduced])

  // once, when it has been on screen for a moment: the next door, by itself
  useEffect(() => {
    const el = box.current
    if (!el || reduced || n < 2) return
    let t = 0
    const io = new IntersectionObserver(
      (es) => {
        window.clearTimeout(t)
        if (es[es.length - 1].intersectionRatio < 0.7) return
        t = window.setTimeout(() => {
          io.disconnect()
          const s = strip.current
          if (!touched.current && s && s.scrollLeft < 1) s.scrollTo({ left: s.clientWidth + GAP, behavior: 'smooth' })
        }, 1100)
      },
      { threshold: [0, 0.7] },
    )
    io.observe(el)
    return () => {
      window.clearTimeout(t)
      io.disconnect()
    }
  }, [n, reduced])

  return (
    <section className="r6-room" aria-labelledby="r6-room-h">
      <div className="r6-room__pic" ref={box}>
        <div className="r6-room__frame">
          <picture>
            <source media={WIDE} srcSet={`${DIR}/room-desk.webp`} />
            <img src={`${DIR}/room-phone.webp`} alt="A pale, sunlit room with one doorway; beside it a stool with a small brass vase." loading="lazy" />
          </picture>
          <div className="r6-room__way">
            <div className="r6-room__strip" ref={strip} role="group" aria-label="The door in the doorway. Scroll sideways to change it." onKeyDown={keys}>
              {doors.map((d, k) => (
                <a key={d.id} href={href('door', d.id)} tabIndex={k === i ? 0 : -1} draggable={false}>
                  <img src={cleanLeaf(d)?.src} alt={d.name} draggable={false} loading={k < 2 ? 'eager' : 'lazy'} />
                </a>
              ))}
            </div>
            <picture>
              <source media={WIDE} srcSet={`${DIR}/room-desk-light.webp`} />
              <img className="r6-room__light" src={`${DIR}/room-phone-light.webp`} alt="" loading="lazy" />
            </picture>
          </div>
        </div>
      </div>
      <div className="r6-room__words">
        <h2 id="r6-room-h" className="r6-d r6-big">
          The door makes the room.
        </h2>
        <p className="r6-room__lead">Same room, same light. Change the door.</p>
        {door && (
          <div className="r6-room__door">
            <p className="r6-room__name r6-d" aria-live="polite">
              {door.name}
            </p>
            <p className="r6-room__price">{priceLine(door)}, made to your doorway</p>
            <p className="r6-room__turn">
              <button type="button" onClick={() => pick(i - 1)} aria-disabled={i === 0} aria-label="The door before">
                <Arrow back />
              </button>
              <button type="button" onClick={() => pick(i + 1)} aria-disabled={i === n - 1} aria-label="The next door">
                <Arrow />
              </button>
            </p>
          </div>
        )}
        <div className="r6-room__small" ref={small} role="group" aria-label="Doors to choose from">
          {doors.map((d, k) => (
            <button key={d.id} type="button" onClick={() => pick(k)} aria-pressed={k === i} aria-label={d.name}>
              <img src={cleanLeaf(d)?.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
        {door && (
          <div className="r6-room__ctas">
            <a className="r6-btn r6-btn--ink" href={href('door', door.id)}>
              See this door
            </a>
            <a className="r6-btn r6-btn--line" href={`/try/${door.id}`}>
              Try it in your doorway
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
