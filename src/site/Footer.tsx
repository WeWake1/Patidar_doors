import { Link } from 'react-router-dom'
import { config } from '../config'
import { HOURS, SECTIONS, WA } from './lib/links'

export function Footer() {
  return (
    <footer className="pd-end">
      <nav className="pd-end__what" aria-label="What we sell">
        {SECTIONS.map((s) => (
          <Link key={s.page} className="pd-d" to={`/${s.page}`}>
            {s.name}
          </Link>
        ))}
      </nav>
      <div className="pd-end__who">
        <div className="pd-end__mark">
          <img
            src="/images/logo/patidar-logo-cream-600.png"
            width={600}
            height={253}
            alt="Patidar: doors, plywoods, boards"
            loading="lazy"
          />
          <p className="pd-d">Three generations of timber.</p>
        </div>
        <p>
          <a href={`tel:${config.phoneTel}`}>{config.phoneDisplay}</a>
          <a href={WA} target="_blank" rel="noopener">
            WhatsApp
          </a>
          <a href={`mailto:${config.email}`}>Email</a>
        </p>
        <p>
          <a href={config.mapsUrl} target="_blank" rel="noopener">
            Nagasandra, {config.city}
          </a>
          <span>{HOURS}</span>
        </p>
        <p>
          <Link to="/shop">Everything we sell</Link>
          <Link to="/visit">Visit</Link>
          <Link to="/faq">Questions</Link>
          <Link to="/policies">Policies</Link>
        </p>
      </div>
      <p className="pd-end__note">
        {config.brand} is part of {config.parentBrand}.
      </p>
    </footer>
  )
}
