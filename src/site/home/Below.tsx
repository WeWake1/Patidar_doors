/** The foot of the home page: how it goes and what is paid when, and the visit, which is what the site is for. Every
 *  fact here is confirmed (PRODUCT.md, "Confirmed sales flow"; src/config.ts). */
import { useEffect, useRef, useState } from 'react'
import { config, whatsappLink } from '../../config'
import { HOURS, LANDMARK } from '../lib/links'
import { Reach } from '../Visit'
import type * as Place from './place'

/* ------------------------------------------------------------------ how it goes */
const HOW: { when: string; what: string; pay: string }[] = [
  { when: 'Today', what: 'Send us a door you like on WhatsApp, or choose one at the store.', pay: 'Nothing' },
  { when: 'Within 24 hours', what: 'We call you back and fix a visit.', pay: 'Nothing' },
  { when: 'At your home', what: 'We measure your doorway and agree the size and the price.', pay: 'Nothing' },
  { when: 'Once you say yes', what: 'We make your door in our own factory. It takes 10 to 14 working days.', pay: 'Half' },
  { when: 'At your doorway', what: 'We hang it and line it up, and you check it.', pay: 'The rest' },
]

export function How() {
  return (
    <section className="pd-how" aria-labelledby="pd-how-h">
      <h2 id="pd-how-h" className="pd-d pd-big">
        How it goes.
      </h2>
      <p className="pd-how__pay" aria-hidden="true">
        You pay
      </p>
      <ol className="pd-how__rows">
        {HOW.map((h) => (
          <li key={h.when}>
            <h3>{h.when}</h3>
            <p>{h.what}</p>
            <b className="pd-d">
              <span className="pd-sr">You pay: </span>
              {h.pay}
            </b>
          </li>
        ))}
      </ol>
      <p className="pd-how__note">
        Nothing is paid on this website. Changed your mind before we start making it? It costs nothing. We measure and fit
        across {config.serviceCity}; further away we send the material, without fitting.
      </p>
    </section>
  )
}

/* ------------------------------------------------------------------ visit */
/** "Mon–Sat, 9am–7pm IST" (src/config.ts), told in the store's own time whatever clock the phone is on. */
function hoursNow(d = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = get('weekday')
  const h = Number(get('hour'))
  if (day !== 'Sun' && h < 9) return { open: false, words: 'Closed now. Opens at 9am today.' }
  if (day !== 'Sun' && h < 19) return { open: true, words: 'Open now, until 7pm.' }
  const next = day === 'Sat' || day === 'Sun' ? 'on Monday at 9am' : 'at 9am tomorrow'
  return { open: false, words: `Closed now. Opens ${next}.` }
}

function Streets() {
  const box = useRef<HTMLAnchorElement>(null)
  const [p, setP] = useState<typeof Place | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return
        io.disconnect()
        void import('./place').then(setP) // the streets are drawn only for those who get this far
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <a className="pd-map" ref={box} href={config.mapsUrl} target="_blank" rel="noopener" aria-label="Map: across Tumkur Road from Nagasandra metro station and IKEA. Opens Google Maps.">
      {p && (
        <svg viewBox={`${p.PLACE_BOX.x} ${p.PLACE_BOX.y} ${p.PLACE_BOX.w} ${p.PLACE_BOX.h}`} aria-hidden="true">
          <path className="m-block" d={p.BLOCKS} />
          <path className="m-lane" d={p.LANES} />
          <path className="m-street" d={p.STREETS} />
          <path className="m-trunk" d={p.TRUNK} />
          <path className="m-fly" d={p.FLYOVER} />
          <path className="m-fly-in" d={p.FLYOVER} />
          <path className="m-ikea" d={p.IKEA} />
          <path className="m-metro" d={p.METRO} />
          <path className="m-station" d={p.STATION} />
          <path className="m-bridge" d={p.FOOTBRIDGE} />
          <text x="82" y="-190">
            IKEA
          </text>
          <text className="m-stop" x="21" y="-61.6" transform="rotate(20.9 21 -61.6)">
            Nagasandra metro
          </text>
          <text className="m-road" x="-104" y="-76" transform="rotate(20.1 -104 -76)">
            Tumkur Road
          </text>
          {/* the shop: a door, standing on its spot */}
          <g transform={`translate(${p.SHOP.x} ${p.SHOP.y})`}>
            <path className="m-shop" d="M-15 -4V-66H15V-4Z" />
            <circle className="m-knob" cx="8" cy="-33" r="2.6" />
            <text className="m-name pd-d" x="-16" y="4">
              Patidar Doors
            </text>
          </g>
        </svg>
      )}
      <small>© OpenStreetMap contributors</small>
    </a>
  )
}

/** `page`: on /visit it is the page, and its heading the page's own. */
export function Come({ page = false }: { page?: boolean }) {
  const H = page ? 'h1' : 'h2'
  const [now, setNow] = useState<ReturnType<typeof hoursNow> | null>(null) // the visitor's minute, not the build machine's
  useEffect(() => {
    const back = () => setNow(hoursNow())
    back()
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [])
  return (
    <section className="pd-come" id="visit" aria-labelledby="pd-come-h">
      <div className="pd-come__words">
        <H id="pd-come-h" className={`pd-d ${page ? 'pd-title' : 'pd-big'}`}>
          Come and open one.
        </H>
        <p className="pd-come__lead">
          Run your hand down the grain, compare the finishes side by side, and bring a photo of your doorway.
        </p>
        <p className="pd-come__where pd-d">{LANDMARK}.</p>
        <address>{config.storeAddress}</address>
        <p className="pd-come__hours">
          {now && <b className={now.open ? 'is-open' : undefined}>{now.words}</b>} {HOURS}.
        </p>
        <div className="pd-come__ctas">
          <Reach big />
        </div>
        <p className="pd-come__trade">
          Architect, contractor or carpenter?{' '}
          <a href={whatsappLink(`Hello ${config.brand}, here is my list of doors and sizes.`)} target="_blank" rel="noopener">Send us your list of sizes</a>.
        </p>
      </div>
      <Streets />
    </section>
  )
}
