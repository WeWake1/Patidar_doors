import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { Arrow, CategoryArt } from '../Icons'
import { useReduced, useWide } from '../lib/env'
import { SECTIONS } from '../lib/links'
import { loadPage } from '../lib/pages'
import { leftOff } from '../lib/scroll'
import type { Hero as Scene } from '../three/hero'
import { Come, How } from './Below'
import { left } from './left'
import { Making } from './Making'
import { Room } from './Room'

const LINE = 'No middleman between the log and your door.'

/**
 * The opening: a door alone, then a row of them, then five doorways onto the five things we sell (three/hero.ts says
 * how it moves). It starts as a still picture of its own first moment, so the page is there before the 3D is; where
 * there is no 3D the picture simply stays.
 */
function Opening({ flat, onFlat }: { flat: boolean; onFlat: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLParagraphElement>(null)
  const roof = useRef<HTMLHeadingElement>(null)
  const ticks = useRef<HTMLParagraphElement>(null)
  const caps = useRef<(HTMLParagraphElement | null)[]>([])
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  const scene = useRef<Scene | null>(null)
  const through = useRef(0)
  const wide = useWide()
  const reduced = useReduced()
  const navigate = useNavigate()
  const back = useNavigationType() === 'POP'
  const { key } = useLocation()
  const [ended, setEnded] = useState(false)
  // Back lands part of the way in: the first moment's picture would only flash past
  const [midway] = useState(() => back && (!!left.at || leftOff(key) > 40))
  const [cameBack] = useState(back)

  useEffect(() => {
    if (flat) return
    let live = true
    import('../three/hero')
      .then(({ startHero }) => {
        if (!live || !canvas.current || !track.current || !stage.current) return
        scene.current = startHero({
          canvas: canvas.current,
          track: track.current,
          stage: stage.current,
          title: title.current,
          line: line.current,
          roof: roof.current,
          ticks: ticks.current,
          caps: caps.current,
          links: links.current,
          wide,
          reduced,
          back: cameBack,
          onEnded: setEnded,
          onFlat,
        })
      })
      .catch(() => live && onFlat())
    return () => {
      live = false
      scene.current?.destroy()
      scene.current = null
    }
  }, [wide, reduced, flat, cameBack, onFlat])
  useEffect(() => () => window.clearTimeout(through.current), [])

  const go = (i: number) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return // a new tab, if that's asked for
    const ms = scene.current?.enter(i)
    if (!ms) return
    e.preventDefault()
    const to = `/${SECTIONS[i].page}`
    void loadPage(to)
    through.current = window.setTimeout(() => navigate(to), ms)
  }
  const headed = wide && !reduced && !flat
  return (
    <section
      className={`pd-hero${flat ? ' is-flat' : ''}${midway ? ' is-midway' : ''}`}
      aria-labelledby="pd-home-h"
    >
      <div className="pd-hero__track" ref={track}>
        <div className="pd-hero__stage" ref={stage}>
          <div className="pd-hero__title" ref={title}>
            <h1 id="pd-home-h" className="pd-d pd-title">
              Made to measure.
            </h1>
            <p className="pd-sub">Doors pressed and finished in our own factory, for your doorway alone.</p>
          </div>
          <div className="pd-hero__still">
            <picture>
              <source media="(min-width: 901px)" srcSet="/images/hero/home-desk.webp" />
              <img src="/images/hero/home-phone.webp" alt="A carved teak door with its lock, standing alone in a pale studio." fetchPriority="high" />
            </picture>
          </div>
          {!flat && (
            <>
              <canvas
                ref={canvas}
                role="img"
                aria-label="The door turns to show how thick it is; more doors rise into a row that closes up into one wall; and five of them open onto the five things we sell: a log that opens to its grain, a carved door, a stack of plywood, a WPC door in the rain, and a board rising out of rice husk."
              />
              <p className="pd-hero__cap pd-d" ref={(el) => void (caps.current[0] = el)}>
                Pressed and finished in our own factory.
              </p>
              <p className="pd-hero__cap pd-hero__cap--right pd-d" ref={(el) => void (caps.current[1] = el)}>
                A slab of real thickness, cut to your doorway.
              </p>
              {!reduced && (
                <p className="pd-hero__line pd-d" ref={line}>
                  {LINE}
                </p>
              )}
              {headed && (
                <h2 id="pd-cats-h" className="pd-hero__roof pd-d" ref={roof}>
                  Five things, one roof.
                </h2>
              )}
              <nav aria-label="Through the doorways">
                {SECTIONS.map((s, i) => (
                  <Link
                    key={s.page}
                    className="pd-way pd-d"
                    to={`/${s.page}`}
                    draggable={false}
                    onClick={go(i)}
                    onFocus={(e) => e.currentTarget.matches(':focus-visible') && scene.current?.visit(i)}
                    ref={(el) => void (links.current[i] = el)}
                  >
                    <span>
                      {s.name}
                      {!wide && <Arrow />}
                    </span>
                  </Link>
                ))}
              </nav>
              {!wide && (
                <p className="pd-hero__marks" aria-hidden="true" ref={ticks}>
                  {SECTIONS.map((s) => (
                    <i key={s.page} />
                  ))}
                </p>
              )}
              {!wide && ended && (
                <button type="button" className="pd-again" onClick={() => scene.current?.replay()}>
                  Play again
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/** The five, in a list, each with its line drawing. `headed`: the wall of doorways above already carries its heading. */
function Categories({ headed, lead }: { headed: boolean; lead: boolean }) {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const ul = list.current
    if (!ul) return
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }),
      { threshold: 0.35 },
    )
    ul.querySelectorAll('li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])
  return (
    <section className={`pd-cats${headed ? ' pd-cats--headed' : ''}`} aria-labelledby="pd-cats-h">
      {!headed && (
        <h2 id="pd-cats-h" className="pd-d pd-big">
          Five things, one roof.
        </h2>
      )}
      {lead && <p className="pd-cats__lead">{LINE}</p>}
      <ul ref={list}>
        {SECTIONS.map((s) => (
          <li key={s.page}>
            <Link className="pd-cat" to={`/${s.page}`}>
              <span className="pd-cat__name pd-d">{s.name}</span>
              <span className="pd-cat__what">{s.what}</span>
              <CategoryArt page={s.page} />
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Home() {
  const wide = useWide()
  const reduced = useReduced()
  const [flat, setFlat] = useState(false)
  const [onFlat] = useState(() => () => setFlat(true))
  return (
    <>
      <Opening flat={flat} onFlat={onFlat} />
      <Categories headed={wide && !reduced && !flat} lead={reduced || flat} />
      <Making />
      <Room />
      <How />
      <Come />
    </>
  )
}
