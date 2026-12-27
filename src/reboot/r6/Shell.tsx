// PROTOTYPE round 6: the header, menu, visit block and footer every page shares, in round 1 C's look (the owner:
// "simple and bold"): grey-white ground, black ink, safety yellow, Unbounded for what shouts and DM Mono for the
// rest. Facts as in the earlier shells: the sales flow is the client's, the address, landmark and hours are
// src/config.ts.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { config, whatsappLink } from '../../config'
import type { Product } from '../../data/products'
import { Arrow } from './Icons'
import { href, SECTIONS, type Page } from './nav'

export const WA = whatsappLink('Hello Patidar Doors, I saw your website and would like to visit the store.')
export const LANDMARK = 'Opposite IKEA and Nagasandra metro station, Tumkur Road'
export const askFor = (name: string) => whatsappLink(`Hello Patidar Doors, I would like a rate for ${name}.`)

export function Header({ current, tone = 'dark' }: { current?: Page; tone?: 'dark' | 'light' }) {
  const [open, setOpen] = useState(false)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    const back = menuBtn.current
    return () => {
      html.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      back?.focus()
    }
  }, [open])

  return (
    <header className={`r6-head r6-head--${tone}`}>
      <a className="r6-brand" href={href('home')} aria-label="Patidar Doors, home">
        <img
          src={tone === 'dark' ? '/images/logo/patidar-mark.png' : '/images/logo/patidar-mark-cream.png'}
          width={21}
          height={30}
          alt=""
        />
        <span>Patidar Doors</span>
      </a>
      <nav className="r6-nav" aria-label="Sections">
        {SECTIONS.map((s) => (
          <a key={s.page} href={href(s.page)} aria-current={current === s.page ? 'page' : undefined}>
            {s.name}
          </a>
        ))}
      </nav>
      <a className="r6-cta" href={WA}>
        WhatsApp
      </a>
      <button
        ref={menuBtn}
        type="button"
        className="r6-menu-btn"
        aria-expanded={open}
        aria-controls="r6-menu"
        onClick={() => setOpen(true)}
      >
        Menu
      </button>
      {open && (
        <div className="r6-menu" id="r6-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="r6-menu__top">
            <a className="r6-brand" href={href('home')}>
              <img src="/images/logo/patidar-mark.png" width={21} height={30} alt="" />
              <span>Patidar Doors</span>
            </a>
            <button ref={closeBtn} type="button" className="r6-menu__close" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
          <nav aria-label="Sections">
            <ol>
              {SECTIONS.map((s, i) => (
                <li key={s.page}>
                  <a href={href(s.page)} aria-current={current === s.page ? 'page' : undefined}>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {s.name}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="r6-menu__ctas">
            <a className="r6-btn r6-btn--ink" href={WA}>
              WhatsApp us
            </a>
            <a className="r6-btn r6-btn--line" href={config.mapsUrl}>
              Directions
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

export function Visit({ title = 'Come and see it.' }: { title?: ReactNode }) {
  return (
    <section className="r6-visit" aria-labelledby="r6-visit-h">
      <h2 id="r6-visit-h" className="r6-h2">
        {title}
      </h2>
      <div className="r6-visit__grid">
        <div className="r6-visit__where">
          <p className="r6-visit__landmark">{LANDMARK}</p>
          <address>{config.storeAddress}</address>
          <p>{config.hours.replace(' IST', '')}</p>
        </div>
        <p className="r6-visit__flow">
          Send us the door you like on WhatsApp. We call you back within 24 hours, measure your doorway in{' '}
          {config.serviceCity} for free, and start once you approve the measurements. Half when we start, half after
          it is fitted. Nothing is paid online.
        </p>
      </div>
      <div className="r6-visit__ctas">
        <a className="r6-btn r6-btn--ink" href={config.mapsUrl}>
          Directions
        </a>
        <a className="r6-btn r6-btn--line" href={`tel:${config.phoneTel}`}>
          {config.phoneDisplay}
        </a>
        <a className="r6-btn r6-btn--line" href={WA}>
          WhatsApp
        </a>
      </div>
    </section>
  )
}

export function Foot({ note }: { note?: string }) {
  return (
    <footer className="r6-foot">
      <nav aria-label="Sections">
        <a href={href('home')}>Home</a>
        {SECTIONS.map((s) => (
          <a key={s.page} href={href(s.page)}>
            {s.name}
          </a>
        ))}
      </nav>
      <p>
        Prototype · round 6 · not the live site · photos and prices are placeholders · product copy is draft
        {note ? ` · ${note}` : ''}
      </p>
    </footer>
  )
}

/* ------------------------------------------------------------------ a material swatch, drawn from the catalogue's
   own three colours and seeded by the product id (the live site's MaterialArt rule: no two boards alike) */
function rand(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

export function Swatch({ product }: { product: Product }) {
  const v = product.visual
  if (v.kind !== 'material') return <span className="r6-swatch" aria-hidden="true" />
  const r = rand(product.id)
  if (v.material === 'ply') {
    // the cut edge: thin plies, alternately long grain and cross grain, faced top and bottom
    const n = 7 + Math.floor(r() * 4)
    return (
      <svg className="r6-swatch" viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true">
        <rect width="120" height="90" fill={v.base} />
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} y={(i * 90) / n} width="120" height={90 / n} fill={i % 2 ? v.dark : v.light} opacity={0.55} />
        ))}
        <rect width="120" height="5" fill={v.light} />
        <rect y="85" width="120" height="5" fill={v.light} />
      </svg>
    )
  }
  if (v.material === 'wpc') {
    return (
      <svg className="r6-swatch" viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true">
        <rect width="120" height="90" fill={v.base} />
        <rect y="58" width="120" height="32" fill={v.dark} opacity="0.35" />
      </svg>
    )
  }
  // timber: a plank's face, its grain running the length
  const lines = Array.from({ length: 9 }, () => {
    const y = r() * 90
    const a = (r() - 0.5) * 14
    const b = (r() - 0.5) * 14
    return { d: `M0 ${y.toFixed(1)} C40 ${(y + a).toFixed(1)} 80 ${(y + b).toFixed(1)} 120 ${(y + a / 2).toFixed(1)}`, w: 0.6 + r() * 1.8, light: r() < 0.35 }
  })
  return (
    <svg className="r6-swatch" viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true">
      <rect width="120" height="90" fill={v.base} />
      {lines.map((l, i) => (
        <path key={i} d={l.d} stroke={l.light ? v.light : v.dark} strokeWidth={l.w} fill="none" opacity="0.8" />
      ))}
    </svg>
  )
}

/** A category's products as numbered rows, one block per section; each row asks for a rate on WhatsApp. */
export function ProductRows({ groups, start = 1 }: { groups: [string, Product[]][]; start?: number }) {
  let n = start - 1
  return (
    <div className="r6-rows">
      {groups.map(([section, list]) => (
        <section key={section} className="r6-rows__group" aria-label={section}>
          <h3 className="r6-rows__section">{section}</h3>
          <ol>
            {list.map((p) => {
              n += 1
              return (
                <li key={p.id} className="r6-row">
                  <span className="r6-row__n">{String(n).padStart(2, '0')}</span>
                  <Swatch product={p} />
                  <span className="r6-row__name">{p.name}</span>
                  <span className="r6-row__tag">{p.tag}</span>
                  <a className="r6-row__ask" href={askFor(p.name)}>
                    Ask for a rate <Arrow />
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
