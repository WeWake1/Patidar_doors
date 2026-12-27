import { Link } from 'react-router-dom'
import { FAQS } from '../../data/content'
import { WA } from '../lib/links'

export function Faq() {
  return (
    <section className="pd-page faqpage">
      <h1 className="pd-d pd-title">Questions, answered.</h1>
      <p className="pd-sub">
        Everything about ordering a door made to your size. If yours is not here, ask us{' '}
        <a href={WA} target="_blank" rel="noopener">
          on WhatsApp
        </a>
        , or read <Link to="/policies">our policies</Link>.
      </p>
      <div className="faqpage__list">
        {FAQS.map((f) => (
          <details key={f.q} className="faq">
            <summary className="pd-d">{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
