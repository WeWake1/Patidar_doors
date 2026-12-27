import { lazy, Suspense, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCart } from '../../cart/CartContext'
import { ErrorBoundary } from '../../components/ErrorBoundary'
import { useToast } from '../../components/Toast'
import { config as site, whatsappLink } from '../../config'
import { usePriceBook } from '../../data/priceBook'
import {
  calcPrice,
  defaultConfig,
  DEFAULT_REF,
  describeConfig,
  formatFtIn,
  formatInches,
  formatSizeInches,
  formatSizeLabel,
  FRAME_DESIGN_OPTIONS,
  FRAME_OPTIONS,
  framesFor,
  hardwareFor,
  normalizeConfig,
  SIZE_STEP,
  toSizeId,
  type DoorConfig,
} from '../../data/pricing'
import { COMMON_SIZES, defaultToneId, pricingOf, tryState, type Product as Item, type ProductImage } from '../../data/products'
import { fmtINR, fmtINROrder } from '../../lib/format'
import { cleanLeaf, coverOf, inWorld, isDoor, photosOf, specsOf, useProducts, useStillReading } from '../lib/data'
import { askFor, nameOf } from '../lib/links'
import { useNear } from '../lib/near'
import { Photo } from '../Photo'
import { Cards, Picture, ProductRows } from '../Products'
import { Visit } from '../Visit'
import { NotFound } from './NotFound'

const Nameplate = lazy(() => import('./Nameplate').then((m) => ({ default: m.Nameplate })))

/** Every product has one page: a door, which is made to a size, or a material, which is sold at the store's rate. */
export function Product() {
  const { id } = useParams()
  const all = useProducts()
  const reading = useStillReading()
  const p = all.find((x) => x.id === id)
  // a link the owner has just sent a customer may be to something newer than this copy of the site
  if (!p) return reading ? <div className="pd-hold" /> : <NotFound product />
  return (
    <>
      {isDoor(p) ? <Door key={p.id} p={p} /> : <Material key={p.id} p={p} />}
      <Related p={p} all={all} />
      <Visit title={isDoor(p) ? 'Then come and see it for real.' : 'Come and see it, and feel it.'} />
    </>
  )
}

/* ------------------------------------------------------------------ the pictures: one screenful, more to the side */
/** The shape of the first photograph, which a computer's page is laid out around (site.css, .pd-pdp). */
function shapeOf(p: Item): CSSProperties {
  const first = coverOf(p)
  const shape = first?.w && first.h ? first.w / first.h : 0.8
  return { '--ar': Math.min(1, Math.max(0.52, shape)).toFixed(3) } as CSSProperties
}

function Shots({ p }: { p: Item }) {
  const shots = photosOf(p)
  const strip = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  if (shots.length < 2)
    return (
      <div className="pd-shots">
        <div className="pd-shots__strip">
          <Picture p={p} sizes="(min-width: 901px) 50vw, 100vw" eager />
        </div>
        {p.visual.kind === 'material' && <p className="pd-shots__note">Colour and grain are a guide. The real boards are at the store.</p>}
      </div>
    )
  const go = (i: number) => {
    const el = strip.current
    el?.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }
  return (
    <div className="pd-shots">
      <div
        className="pd-shots__strip"
        ref={strip}
        role="group"
        aria-label="Photographs"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {shots.map((s, i) => (
          <Photo key={s.src} photo={s} sizes="(min-width: 901px) 50vw, 100vw" eager={i === 0} />
        ))}
      </div>
      <div className="pd-shots__pick">
        {shots.map((s, i) => (
          <button key={s.src} type="button" aria-label={`Photograph ${i + 1} of ${shots.length}`} aria-pressed={i === at} onClick={() => go(i)}>
            <img src={s.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ the size, to the quarter inch */
function Dim({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
}) {
  const id = useId()
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / SIZE_STEP) * SIZE_STEP))
  return (
    <div className="pd-dim">
      <div className="pd-dim__head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          <b>{formatInches(value)}</b> {formatFtIn(value)}
        </output>
      </div>
      <div className="pd-dim__row">
        <button
          type="button"
          onClick={() => onChange(clamp(value - SIZE_STEP))}
          disabled={value <= min}
          aria-label={`${label}: a quarter inch less`}
        >
          −
        </button>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={SIZE_STEP}
          value={value}
          style={{ '--pct': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          aria-valuetext={`${formatInches(value)}, ${formatFtIn(value)}`}
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + SIZE_STEP))}
          disabled={value >= max}
          aria-label={`${label}: a quarter inch more`}
        >
          +
        </button>
      </div>
      <div className="pd-dim__ends" aria-hidden="true">
        <span>{formatFtIn(min)}</span>
        <span>{formatFtIn(max)}</span>
      </div>
    </div>
  )
}

/** One choice out of a few. Real radio buttons, so the arrow keys work and a screen reader says what they are. */
function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
  hint,
}: {
  legend: string
  options: { id: T; label: string; note?: string }[]
  value: T
  onChange: (v: T) => void
  hint?: string
}) {
  const name = useId()
  return (
    <fieldset className="pd-choice">
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id}>
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
            {o.note && <small>{o.note}</small>}
          </label>
        ))}
      </div>
      {hint && <p className="pd-hint">{hint}</p>}
    </fieldset>
  )
}

const rupee = (n: number) => (n > 0 ? `+${fmtINR(n)}` : n < 0 ? `−${fmtINR(-n)}` : 'Included')

/* ------------------------------------------------------------------ a door */
function Door({ p }: { p: Item }) {
  const book = usePriceBook()
  const cart = useCart()
  const { toast } = useToast()
  const pricing = pricingOf(p)
  const [raw, setRaw] = useState<DoorConfig | null>(null)
  const [size, setSize] = useState<{ heightIn: number; widthIn: number }>(DEFAULT_REF) // a door with no rate card still takes a size: it goes in the message
  const [added, setAdded] = useState(false)

  // the owner's prices can arrive while the page is open: every choice is checked against them on every render
  const cfg = pricing ? (raw ? normalizeConfig(pricing, book, raw) : defaultConfig(pricing, book)) : null
  const quote = pricing && cfg ? calcPrice(pricing, book, cfg) : null
  const { heightIn: h, widthIn: w } = cfg ?? size
  const set = (next: Partial<DoorConfig>) => {
    setAdded(false)
    if (cfg) setRaw({ ...cfg, ...next })
    else setSize((s) => ({ heightIn: next.heightIn ?? s.heightIn, widthIn: next.widthIn ?? s.widthIn }))
  }
  const { height, width } = book.limits
  const common = COMMON_SIZES.filter(
    (s) => s.heightIn >= height.min && s.heightIn <= height.max && s.widthIn >= width.min && s.widthIn <= width.max,
  )
  const frames = pricing ? framesFor(pricing, book) : []
  const hardware = pricing ? hardwareFor(pricing, book) : []

  const message = [
    `Hello ${site.brand}, I would like this door: ${p.name}.`,
    `Size: ${formatSizeLabel(h, w)} (${formatSizeInches(h, w)}).`,
    pricing && cfg ? describeConfig(pricing, book, cfg) + '.' : '',
    quote ? `The website shows ${fmtINROrder(quote.total)}.` : 'Please send me a rate.',
    'When can I see it at the store?',
  ]
    .filter(Boolean)
    .join('\n')
  const add = () => {
    if (!cfg) return
    cart.add(p.id, toSizeId(cfg.heightIn, cfg.widthIn), defaultToneId(p), cfg)
    setAdded(true)
    toast(`${p.name} added to cart`)
  }
  const leaf = cleanLeaf(p)
  const specs = specsOf(p)

  return (
    <>
      <section className="pd-pdp" style={shapeOf(p)} aria-labelledby="pd-name">
        <Shots p={p} />
        <div className="pd-pdp__info">
          <Link className="pd-back" to={`/${p.world}`}>
            {p.world === 'wpc' ? 'WPC' : 'Every door'}
          </Link>
          <h1 id="pd-name" className="pd-d pd-pdp__name">
            {p.name}
          </h1>
          <p className="pd-pdp__tag">{p.story ?? p.tag}</p>
          {quote ? (
            <div className="pd-price" aria-live="polite">
              <span className="pd-price__n pd-d">{fmtINR(quote.total)}</span>
              <span className="pd-price__note">
                for {formatSizeLabel(h, w)}, made and fitted in {site.serviceCity}, GST included
              </span>
            </div>
          ) : (
            <p className="pd-price pd-price__note">Rates for this door are given at the store or on WhatsApp.</p>
          )}

          <fieldset className="pd-size">
            <legend>Your doorway, to the quarter inch</legend>
            <Dim label="Height" value={h} min={height.min} max={height.max} onChange={(v) => set({ heightIn: v })} />
            <Dim label="Width" value={w} min={width.min} max={width.max} onChange={(v) => set({ widthIn: v })} />
            <div className="pd-common" role="group" aria-label="Common sizes">
              <span aria-hidden="true">Common sizes</span>
              {common.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={s.heightIn === h && s.widthIn === w}
                  onClick={() => set({ heightIn: s.heightIn, widthIn: s.widthIn })}
                >
                  {s.label}
                  <small>{s.note}</small>
                </button>
              ))}
            </div>
            <p className="pd-hint">
              {quote &&
                (quote.panel
                  ? quote.snapped
                    ? `Cut from a ${quote.panel.heightIn}″ × ${quote.panel.widthIn}″ board (${quote.panel.sqft} sq ft). That board is what you pay for, so the price holds steady until your size needs the next one up. `
                    : `A stock ${quote.panel.heightIn}″ × ${quote.panel.widthIn}″ board (${quote.panel.sqft} sq ft), cut with nothing wasted. `
                  : `Priced on the exact size: ${quote.area} sq ft. `)}
              We confirm the exact size when we measure your doorway, for free.
            </p>
          </fieldset>

          {pricing && cfg && quote && (
            <>
              {pricing.groups
                .filter((g) => g.choices.length > 1)
                .map((g) => (
                  <Choice
                    key={g.id}
                    legend={g.label}
                    options={g.choices.map((c) => ({
                      id: c.id,
                      label: c.label,
                      note:
                        c.note ??
                        (c.per === 'unit' && c.extra
                          ? `${rupee(c.extra)} per ${pricing.unit === 'sqft' ? 'sq ft' : 'leaf'}`
                          : rupee(c.extra)),
                    }))}
                    value={cfg.choices[g.id] ?? g.choices[0].id}
                    onChange={(v) => set({ choices: { ...cfg.choices, [g.id]: v } })}
                  />
                ))}
              {frames.length > 0 && (
                <Choice legend="Frame (chaukhat)" options={FRAME_OPTIONS} value={cfg.frame} onChange={(v) => set({ frame: v })} />
              )}
              {frames.length > 0 && cfg.frame !== 'none' && (
                <>
                  <Choice
                    legend="Frame type"
                    options={frames.map((f) => ({ id: f.id, label: f.name, note: f.note ?? `${fmtINR(f.ratePerRft)} per running ft` }))}
                    value={cfg.frameType}
                    onChange={(v) => set({ frameType: v })}
                    hint={`${quote.frameRft} running feet at this size.`}
                  />
                  {book.frameDesignExtra > 0 && (
                    <Choice
                      legend="Frame design"
                      options={FRAME_DESIGN_OPTIONS}
                      value={cfg.frameDesign}
                      onChange={(v) => set({ frameDesign: v })}
                    />
                  )}
                </>
              )}
              {hardware.length > 1 && (
                <Choice
                  legend="Hardware"
                  options={hardware.map((x) => ({ id: x.id, label: x.name, note: x.note ?? fmtINR(x.price) }))}
                  value={cfg.hardware}
                  onChange={(v) => set({ hardware: v })}
                />
              )}
              <details className="pd-break">
                <summary>What makes up {fmtINR(quote.total)}</summary>
                <ul>
                  {quote.breakdown.map((l) => (
                    <li key={l.label}>
                      <span>
                        {l.label}
                        {l.note && <small>{l.note}</small>}
                      </span>
                      <b>{fmtINR(l.amount)}</b>
                    </li>
                  ))}
                  <li className="pd-break__total">
                    <span>Total, fitted</span>
                    <b>{fmtINR(quote.total)}</b>
                  </li>
                </ul>
              </details>
            </>
          )}

          <div className="pd-pdp__ctas">
            {quote && (
              <button type="button" className="pd-btn pd-btn--big" onClick={added ? cart.openCart : add}>
                {added ? 'See your cart' : `Add to cart, ${fmtINR(quote.total)}`}
              </button>
            )}
            <a className={`pd-btn pd-btn--big${quote ? ' pd-btn--line' : ''}`} href={whatsappLink(message)} target="_blank" rel="noopener">
              Send this size on WhatsApp
            </a>
            {leaf && tryState(p) === 'ready' && (
              <Link className="pd-btn pd-btn--big pd-btn--line" to={`/try/${p.id}?h=${h}&w=${w}`}>
                See it in your doorway
              </Link>
            )}
          </div>
          <p className="pd-pdp__calm">Nothing is paid now. We measure first, for free, and you can cancel until we start making it.</p>
          <ul className="pd-specs" aria-label="About this door">
            {specs.map((s) => (
              <li key={s}>{s}</li>
            ))}
            <li>Covered against manufacturing defects</li>
          </ul>
        </div>
      </section>
      {leaf && <OnThisDoor p={p} leaf={leaf} />}
    </>
  )
}

/** The brass nameplate, fetched only by those who get near it; its place on the page is kept for it. */
function OnThisDoor({ p, leaf }: { p: Item; leaf: ProductImage }) {
  const box = useRef<HTMLDivElement>(null)
  const near = useNear(box)
  return (
    <div className="pd-plate-hold" ref={box}>
      {near && (
        <ErrorBoundary fallback={null} label="nameplate">
          <Suspense fallback={null}>
            <Nameplate p={p} leaf={leaf} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ timber, ply, sheets */
function Material({ p }: { p: Item }) {
  return (
    <section className="pd-pdp pd-pdp--stuff" style={shapeOf(p)} aria-labelledby="pd-name">
      <Shots p={p} />
      <div className="pd-pdp__info">
        <Link className="pd-back" to={`/${p.world}`}>
          {nameOf(p.world)}
        </Link>
        <h1 id="pd-name" className="pd-d pd-pdp__name">
          {p.name}
        </h1>
        <p className="pd-pdp__tag">{p.story ?? p.tag}</p>
        <ul className="pd-specs" aria-label="About it">
          {specsOf(p).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="pd-pdp__ctas">
          <a className="pd-btn pd-btn--big" href={askFor(p.name)} target="_blank" rel="noopener">
            Ask for a rate
          </a>
          <a className="pd-btn pd-btn--big pd-btn--line" href={site.mapsUrl} target="_blank" rel="noopener">
            See it at the store
          </a>
        </div>
        <p className="pd-pdp__calm">The rate depends on the grade, the size and what is in stock. Tell us what you need it for.</p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ the rest of its kind */
function Related({ p, all }: { p: Item; all: Item[] }) {
  const more = useMemo(() => {
    const kin = inWorld(all, p.world).filter((x) => x.id !== p.id && isDoor(x) === isDoor(p))
    // the ones that come after it, going round: every page points somewhere new
    const from = kin.findIndex((x) => all.indexOf(x) > all.indexOf(p))
    const round = from < 0 ? kin : [...kin.slice(from), ...kin.slice(0, from)]
    return [...round, ...all.filter((x) => isDoor(p) && isDoor(x) && x.world !== p.world)].slice(0, 4)
  }, [p, all])
  if (!more.length) return null
  return (
    <section className="pd-list" aria-labelledby="pd-more-h">
      <div className="pd-list__head">
        <h2 id="pd-more-h" className="pd-d pd-big">
          {isDoor(p) ? 'More doors.' : `More ${nameOf(p.world).toLowerCase()}.`}
        </h2>
      </div>
      {isDoor(p) ? <Cards list={more} /> : <ProductRows groups={[['', more]]} />}
    </section>
  )
}
