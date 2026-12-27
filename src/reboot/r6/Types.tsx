// PROTOTYPE round 6 · the typefaces to choose from, side by side (26 Dec 2026; the owner: "find a few that would fit our
// site perfectly and show me a few examples"). The same words in every one, on the same rows: on a phone you swipe
// sideways and only the letters change; on a computer all five stand next to each other. The picture is the hero's own
// first moment. Each links to the whole home page set in it. How they were chosen: docs/prototypes/README.md, round 6.
import { useEffect, useRef, useState } from 'react'
import { fmtINR } from '../../lib/format'
import { Arrow } from './Icons'
import { SECTIONS } from './nav'
import { loadLook, LOOKS } from './type'
import './r6.css'
import './types.css'

const SAY: Record<string, { by: string; why: string }> = {
  caslon: {
    by: 'With Libre Franklin for reading.',
    why: 'My pick. Warm and sure of itself, and narrow, so it stands tall in a phone’s width, the way a door does. It only reached Google Fonts in September 2026, so hardly any site has it.',
  },
  gambarino: {
    by: 'With General Sans for reading. Both from the Indian Type Foundry.',
    why: 'The most elegant: sharp and light, with long thin strokes. It looks the most expensive and speaks the quietest.',
  },
  gloock: {
    by: 'With Hanken Grotesk for reading.',
    why: 'Thick and thin strokes, a little more dramatic. You liked it in an earlier round. It is wider, so its headlines have to be smaller on a phone.',
  },
  gothic: {
    by: 'With Special Gothic for reading.',
    why: 'Plain, strong capitals: the closest to the letters in your own logo. It reads from across a room, and is the least warm.',
  },
  faculty: {
    by: 'With Familjen Grotesk for reading.',
    why: 'No serifs, but its strokes widen at the ends like letters cut with a chisel. Calm and modern, and the softest voice for a headline.',
  },
}

export function Types() {
  const row = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [at, setAt] = useState(0)
  useEffect(() => {
    void Promise.all(LOOKS.map(loadLook)).then(() => setReady(true))
  }, [])
  const go = (i: number) => row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: 'smooth' })
  return (
    <div className={`rb r6-types${ready ? ' is-ready' : ''}`}>
      <header className="r6-types__head">
        <h1>Five typefaces, the same words</h1>
        <p>
          <span className="r6-types__phone">Swipe sideways: only the letters change. </span>
          Under each one is a link to the whole home page set in it.
        </p>
      </header>
      <nav className="r6-types__tabs" aria-label="Typefaces">
        {LOOKS.map((l, i) => (
          <button key={l.id} type="button" aria-pressed={i === at} onClick={() => go(i)} aria-label={l.name}>
            {i + 1}
          </button>
        ))}
      </nav>
      <div className="r6-types__row" ref={row} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {LOOKS.map((l) => (
          <section key={l.id} data-type={l.id} aria-label={l.name}>
            <div className="r6 r6-types__one">
              <h2 className="r6-d">{l.name}</h2>
              <div className="r6-types__door">
                <img src="/reboot/frames/r6/hero-door.webp" width={780} height={1440} alt="" />
                <p className="r6-d r6-types__title">Made to measure.</p>
                <p className="r6-types__sub">Doors pressed and finished in our own factory, for your doorway alone.</p>
              </div>
              <ul className="r6-types__names">
                {SECTIONS.map((s) => (
                  <li key={s.page} className="r6-d">
                    {s.name}
                  </li>
                ))}
              </ul>
              <p className="r6-types__size">
                <b className="r6-d">8′ × 3′ 2¼″</b>
                <span>from {fmtINR(28500)}</span>
              </p>
              <p className="r6-types__text">
                We buy the logs whole, saw them in our own yard and season them to resist warping. Your door is pressed and
                finished in our own factory, then hung in your doorway.
              </p>
              <p>
                <span className="r6-btn r6-btn--ink">Directions</span>
              </p>
              <p className="r6-types__why">
                {SAY[l.id]?.why} {SAY[l.id]?.by}
              </p>
              <a className="r6-types__go" href={`/reboot/?variant=home&type=${l.id}`}>
                See the home page in it <Arrow />
              </a>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
