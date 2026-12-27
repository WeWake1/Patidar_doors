import { config, whatsappLink } from '../../config'
import { Come, How } from '../home/Below'

export function VisitPage() {
  return (
    <div className="pd-visitpage">
      <Come page />
      <section className="pd-ask" aria-labelledby="pd-ready-h">
        <h2 id="pd-ready-h" className="pd-d pd-big">
          Tell us before you come.
        </h2>
        <p>
          Send your list or your measurements on WhatsApp, and we will have the material pulled out and ready when you
          arrive.
        </p>
        <a
          className="pd-btn pd-btn--big"
          href={whatsappLink(`Hello ${config.brand}, I am planning to visit the store. I would like to see: `)}
          target="_blank"
          rel="noopener"
        >
          Send your list
        </a>
      </section>
      <How />
    </div>
  )
}
