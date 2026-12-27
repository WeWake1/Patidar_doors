import { Link } from 'react-router-dom'
import type { Product } from '../data/products'
import { coverOf, isDoor, priceLine, sectionTitle } from './lib/data'
import { askFor, productHref } from './lib/links'
import { NoPhoto, Photo } from './Photo'

/** Materials with a picture of their grain (scripts/build-swatches.mjs), by product id. */
const GRAIN = new Set(
  (
    'burmese-teak burma-border-teak gana-teak commercial-teak australian-honne malaysian-honne redsal whitesal mahagony ' +
    'neem-premium neem-regular xtreme-ply xplor-ply xlent-ply xlent-710-ply xtron-club-prime-710 xtron-signature-710 ' +
    'xtron-calibrated xtorq-bb wpc-sheets'
  ).split(' '),
)

/** A material with no photograph yet: its colour and grain, as a guide. One the owner has added since is shown as its
 *  plain colour, never as another wood's grain. */
export function Swatch({ product: p, sizes }: { product: Product; sizes: string }) {
  if (p.visual.kind !== 'material') return <NoPhoto />
  if (!GRAIN.has(p.id)) return <span className="pd-swatch" style={{ background: p.visual.base }} />
  const src = (w: number) => `/images/swatches/${p.id}-${w}.webp`
  return (
    <img
      src={src(900)}
      srcSet={`${src(240)} 240w, ${src(900)} 900w`}
      sizes={sizes}
      width={900}
      height={675}
      alt=""
      loading="lazy"
      decoding="async"
    />
  )
}

/** A product's picture: its own photograph; a door still to be photographed; or its material. */
export function Picture({ p, sizes, eager }: { p: Product; sizes: string; eager?: boolean }) {
  const photo = coverOf(p)
  if (photo) return <Photo photo={photo} sizes={sizes} eager={eager} />
  return isDoor(p) ? <NoPhoto /> : <Swatch product={p} sizes={sizes} />
}

/** Timber, ply and boards: a line each, by section. The whole line opens the product; the button asks for a rate. */
export function ProductRows({ groups }: { groups: [string, Product[]][] }) {
  return (
    <div className="pd-rows">
      {groups.map(([section, list]) => (
        <section key={section} className="pd-rows__group" aria-label={sectionTitle(section)}>
          {groups.length > 1 && <h3 className="pd-rows__section">{sectionTitle(section)}</h3>}
          <ul>
            {list.map((p) => (
              <li key={p.id} className="pd-row">
                <span className="pd-row__pic">
                  <Picture p={p} sizes="120px" />
                </span>
                <Link className="pd-row__name pd-d" to={productHref(p.id)}>
                  {p.name}
                </Link>
                <span className="pd-row__tag">{p.tag}</span>
                <a className="pd-row__ask" href={askFor(p.name)} target="_blank" rel="noopener">
                  Ask for a rate<span className="pd-sr"> for {p.name}, on WhatsApp</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Doors, and everything in the shop: its picture, its name, what it starts at. */
export function Card({ p, eager }: { p: Product; eager?: boolean }) {
  return (
    <Link className="pd-card" to={productHref(p.id)}>
      <span className="pd-card__pic">
        <Picture p={p} sizes="(min-width: 1200px) 23vw, (min-width: 901px) 31vw, 48vw" eager={eager} />
      </span>
      <span className="pd-card__name pd-d">{p.name}</span>
      <span className="pd-card__price">{priceLine(p)}</span>
    </Link>
  )
}
export const Cards = ({ list, eager = 0 }: { list: Product[]; eager?: number }) => (
  <div className="pd-cards">
    {list.map((p, i) => (
      <Card key={p.id} p={p} eager={i < eager} />
    ))}
  </div>
)
