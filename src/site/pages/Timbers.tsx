import { useEffect, useRef, useState } from 'react'
import { bySection, inWorld, useProducts } from '../lib/data'
import { useReduced, useWide } from '../lib/env'
import { beat, runFilm, type FilmHandle } from '../lib/film'
import { createSeq, frameUrls } from '../lib/seq'
import { ProductRows } from '../Products'
import { Visit } from '../Visit'

/** A teak log is sawn open and its two halves part, each the mirror of the other (rendered by tools/render). The film
 *  rests on that last picture: the page never cuts to a panel of words. */
const FRAMES = 60
const DIR = '/frames/log'
const BEATS = [
  { a: 0.2, b: 0.47, text: 'We buy the log whole.' },
  { a: 0.45, b: 0.72, text: 'And saw it open in our own yard.' },
  { a: 0.7, b: 1.01, text: 'One cut, two halves that mirror each other. Bookmatched.' },
]
const PLAY_MS = 6500

function Cut() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const beats = useRef<HTMLOListElement>(null)
  const film = useRef<FilmHandle | null>(null)
  const wide = useWide()
  const reduced = useReduced()
  const [over, setOver] = useState(false)

  useEffect(() => {
    const [r, st, cv, t, ol] = [root.current, stage.current, canvas.current, title.current, beats.current]
    if (!r || !st || !cv || !t || !ol) return
    const lines = [...ol.children] as HTMLElement[]
    const seq = createSeq(cv, frameUrls(`${DIR}/${wide ? 'desk' : 'phone'}`, FRAMES), { start: reduced ? FRAMES - 1 : 0 })
    if (!reduced)
      film.current = runFilm({
        root: r,
        watch: st,
        seq,
        duration: PLAY_MS,
        onProgress: (p) => {
          if (wide) {
            const v = beat(p, 0, 0.2)
            t.style.opacity = v.toFixed(3)
            t.style.transform = `translateY(${((1 - v) * -24).toFixed(1)}px)`
          }
          lines.forEach((el, i) => {
            const { a, b } = BEATS[i]
            const v = wide ? beat(p, a, b) : p >= a - 0.02 ? 1 : 0
            el.style.opacity = wide ? v.toFixed(3) : ''
            el.style.transform = wide ? `translateY(${((1 - v) * 18).toFixed(1)}px)` : ''
            el.classList.toggle('is-on', v > 0)
          })
        },
        onStart: () => setOver(false),
        onEnd: () => setOver(true),
      })
    return () => {
      film.current?.destroy()
      film.current = null
      seq.destroy()
      for (const el of [t, ...lines]) el.removeAttribute('style')
    }
  }, [wide, reduced])

  return (
    <section className="pd-cut" ref={root} aria-labelledby="pd-timbers-h">
      <div className="pd-cut__stage">
        <h1 id="pd-timbers-h" className="pd-d pd-title" ref={title}>
          Straight <br className="pd-cut__br" />
          from the log.
        </h1>
        <div className="pd-cut__pic" ref={stage}>
          <picture>
            <source media="(min-width: 901px) and (prefers-reduced-motion: reduce)" srcSet={`${DIR}/desk/059.webp`} />
            <source media="(prefers-reduced-motion: reduce)" srcSet={`${DIR}/phone/059.webp`} />
            <source media="(min-width: 901px)" srcSet={`${DIR}/desk/000.webp`} />
            <img
              src={`${DIR}/phone/000.webp`}
              alt="A teak log, bark on, sawn down its length: the two halves open to matching grain."
              fetchPriority="high"
            />
          </picture>
          <canvas ref={canvas} aria-hidden="true" />
          {over && !wide && (
            <button type="button" className="pd-again" onClick={() => film.current?.replay()}>
              Play again
            </button>
          )}
        </div>
        <ol className="pd-cut__beats" ref={beats}>
          {BEATS.map((b) => (
            <li key={b.text} className="pd-d">
              {b.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Timbers() {
  const timbers = inWorld(useProducts(), 'timbers')
  return (
    <>
      <Cut />
      <section className="pd-list" id="all" aria-labelledby="pd-yard-h">
        <div className="pd-list__head">
          <h2 id="pd-yard-h" className="pd-d pd-big">
            Sawn in our own yard.
          </h2>
          <p>
            Teak, honne, sal, mahogany and neem, bought as whole logs and sawn by us. No middleman. Ask for a rate on
            WhatsApp, or come and see them at the store.
          </p>
        </div>
        <ProductRows groups={bySection('timbers', timbers)} />
      </section>
      <Visit title="Come and see the timber." />
    </>
  )
}
