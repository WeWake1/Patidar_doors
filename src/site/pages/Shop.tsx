import { Link, useSearchParams } from 'react-router-dom'
import type { Product, WorldId } from '../../data/products'
import { WORLDS } from '../../data/worlds'
import { t } from '../../lib/i18n'
import { bySection, inWorld, isDoor, useProducts } from '../lib/data'
import { nameOf } from '../lib/links'
import { Cards, ProductRows } from '../Products'

/** Everything in the catalogue on one page, for the person who only wants to look through it. */
export function Shop() {
  const [params, setParams] = useSearchParams()
  const all = useProducts()
  const asked = params.get('world')
  const world = WORLDS.some((w) => w.id === asked) ? (asked as string) : 'all' // it is in a link anyone can type
  const list = world === 'all' ? all : all.filter((p) => p.world === world)
  // doors are chosen by looking, so they get the pictures; timber, ply and boards by name and grade, so they get a line each
  const doors = list.filter(isDoor)
  const rest = list.filter((p) => !isDoor(p))
  const stuff: [string, Product[]][] =
    world === 'all'
      ? WORLDS.map((w): [string, Product[]] => [nameOf(w.id), inWorld(rest, w.id)]).filter(([, l]) => l.length > 0)
      : bySection(world as WorldId, rest)
  const pick = (w: string) => setParams(w === 'all' ? {} : { world: w }, { replace: true, preventScrollReset: true })
  return (
    <section className="pd-page pd-shop">
      <h1 className="pd-d pd-title">Everything we sell.</h1>
      <p className="pd-sub">
        All of it is at the store, opposite IKEA. For boards and doors made from rice husk, see <Link to="/nfc">NFC</Link>.
      </p>
      <div className="pd-pick" role="group" aria-label={t('shop.filterLabel')}>
        {['all', ...WORLDS.map((w) => w.id)].map((w) => (
          <button key={w} type="button" className="chip" aria-pressed={w === world} onClick={() => pick(w)}>
            {w === 'all' ? t('shop.filterAll') : nameOf(w)}
          </button>
        ))}
      </div>
      <h2 className="pd-sr" aria-live="polite">
        {world === 'all'
          ? t('shop.resultsAll', { count: list.length })
          : t('shop.resultsWorld', { count: list.length, world: nameOf(world) })}
      </h2>
      {list.length ? (
        <>
          {doors.length > 0 && <Cards list={doors} eager={2} />}
          {stuff.length > 0 && <ProductRows groups={stuff} />}
        </>
      ) : (
        <div className="pd-none">
          <p className="pd-d pd-big">{t('shop.noneInRange')}</p>
          <p>{t('shop.noneInRangeBody')}</p>
          <button type="button" className="pd-btn" onClick={() => pick('all')}>
            {t('shop.showAll')}
          </button>
        </div>
      )}
    </section>
  )
}
