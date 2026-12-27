import { useEffect, useRef, useState } from 'react'
import { fmtINR } from '../../lib/format'
import { FACES, loadFace } from '../lib/type'
import { SECTIONS } from '../lib/links'

/** For the owner: the same words in each typeface (docs/decisions.md, 2026-12-27). Nothing links here. */
export function TypeTrial() {
  const row = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useEffect(() => FACES.forEach((f) => void loadFace(f)), [])
  const go = (i: number) => row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: 'smooth' })
  return (
    <section className="pd-page">
      <h1 className="pd-d pd-title">Six typefaces, the same words.</h1>
      <p className="pd-sub">
        Look at the shapes of the letters, not the words. Under each one, a button sets the whole site in it for as long as
        this tab is open.
      </p>
      <div className="pd-faces__tabs">
        {FACES.map((f, i) => (
          <button key={f.id} type="button" aria-pressed={i === at} aria-label={f.name} onClick={() => go(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div
        className="pd-faces__row"
        ref={row}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {FACES.map((f, i) => (
          <article key={f.id} className="pd-face" data-type={f.id} aria-label={f.name}>
            <h2 className="pd-face__name">
              {i + 1}. {f.name}
            </h2>
            <div className="pd-face__door">
              <p className="pd-d pd-title">Made to measure.</p>
              <p className="pd-sub">Doors pressed and finished in our own factory, for your doorway alone.</p>
              <img src="/images/hero/home-phone.webp" alt="" loading="lazy" />
            </div>
            <ul className="pd-face__five">
              {SECTIONS.map((s) => (
                <li key={s.page} className="pd-d">
                  {s.name}
                </li>
              ))}
            </ul>
            <p className="pd-d pd-face__size">
              8′ × 3′ 2¼″
              <br />
              from {fmtINR(28500)}
            </p>
            <p>
              We buy the logs whole, saw them in our own yard and season them to resist warping. Your door is pressed and
              finished in our own factory, then hung in your doorway.
            </p>
            <p className="pd-face__why">{f.why}</p>
            <p className="pd-face__by">{f.by}.</p>
            {/* a plain link: the whole page loads again, wearing the face */}
            <a className="pd-btn" href={`/?type=${f.id}`}>
              See the site in it
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}
