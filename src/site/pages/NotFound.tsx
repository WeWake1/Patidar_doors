import { Link } from 'react-router-dom'
import { SECTIONS } from '../lib/links'

/** A wrong address, or a product that has been taken off the catalogue. */
export function NotFound({ product = false }: { product?: boolean }) {
  return (
    <section className="pd-page pd-missing">
      <h1 className="pd-d pd-title">{product ? 'Not in the store any more.' : 'No door here.'}</h1>
      <p className="pd-sub">
        {product
          ? 'This product may have been taken off the catalogue. Here is everything we sell today.'
          : 'This page does not exist, or it has moved.'}
      </p>
      <p className="pd-missing__links">
        {SECTIONS.map((s) => (
          <Link key={s.page} className="pd-d" to={`/${s.page}`}>
            {s.name}
          </Link>
        ))}
      </p>
      <div className="pd-ctas">
        <Link className="pd-btn" to="/shop">
          Everything we sell
        </Link>
        <Link className="pd-btn pd-btn--line" to="/">
          Home
        </Link>
      </div>
    </section>
  )
}
