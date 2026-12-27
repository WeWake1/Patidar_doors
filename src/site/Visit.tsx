import type { ReactNode } from 'react'
import { config } from '../config'
import { HOURS, LANDMARK, WA } from './lib/links'

/** The three things a visitor can do next, in the order that suits the shop: come, call, write. */
export const Reach = ({ big = false }: { big?: boolean }) => {
  const b = big ? ' pd-btn--big' : ''
  return (
    <>
      <a className={`pd-btn${b}`} href={config.mapsUrl} target="_blank" rel="noopener">
        Directions
      </a>
      <a className={`pd-btn pd-btn--line${b}`} href={`tel:${config.phoneTel}`}>
        Call
      </a>
      <a className={`pd-btn pd-btn--line${b}`} href={WA} target="_blank" rel="noopener">
        WhatsApp
      </a>
    </>
  )
}

/** How every category's and every product's page ends. */
export function Visit({ title = 'Come and see it.' }: { title?: ReactNode }) {
  return (
    <section className="pd-visit" aria-labelledby="pd-visit-h">
      <h2 id="pd-visit-h" className="pd-d pd-big">
        {title}
      </h2>
      <div className="pd-visit__grid">
        <div className="pd-visit__where">
          <p className="pd-visit__landmark pd-d">{LANDMARK}.</p>
          <address>{config.storeAddress}</address>
          <p>{HOURS}</p>
        </div>
        <p className="pd-visit__flow">
          Or send us what you like on WhatsApp. We call you back within 24 hours, measure your doorway in{' '}
          {config.serviceCity} for free, and start once you approve the size and the price. Half when we start, half after it
          is fitted. Nothing is paid on this website.
        </p>
      </div>
      <div className="pd-visit__ctas">
        <Reach />
      </div>
    </section>
  )
}
