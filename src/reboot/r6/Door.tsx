// PROTOTYPE round 6 · one door's page. The owner: "we can use the H one, in each door's product page as a special
// thing" and "for the size feature we can utilize a similar feature which we had in the very first website". So the
// door's photograph first and big (on a phone it owns the first screen; decisions: no sticky buy bar), then the live
// site's size controls (two sliders to the quarter inch, ± nudges, the common sizes, the stock-board hint, the door's
// own options) with the live site's own price arithmetic (calcPrice over the door's rate card and the shop's price
// book, so the number is the one the live site would quote, placeholder rates and all). Then round 2's H on this
// door: its leaf with a brass plate (tools/render/r6/plate.py) your family's name is engraved into as you type. Drag
// the plate to move it. The name never leaves the device.
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PEvent } from 'react'
import { config as site, whatsappLink } from '../../config'
import {
  calcPrice,
  defaultConfig,
  describeConfig,
  formatFtIn,
  formatInches,
  formatSizeInches,
  formatSizeLabel,
  normalizeConfig,
  SIZE_STEP,
  type DoorConfig,
} from '../../data/pricing'
import { usePriceBook } from '../../data/priceBook'
import { COMMON_SIZES, pricingOf, type Product, type ProductImage } from '../../data/products'
import { useCatalogStatus } from '../../data/useCatalog'
import { fmtINR, fmtINROrder } from '../../lib/format'
import { engrave, fontsReady, type PlateData, type Style } from '../r2/h/engrave'
import { isWide } from '../lib/film'
import { cleanLeaf, coverOf, isDoor, useProducts } from './data'
import { CategoryArt } from './Icons'
import { href } from './nav'
import { Foot, Header, LANDMARK, Visit } from './Shell'
import './r6.css'

const FALLBACK = 'architect-teak-door'

export function Door() {
  const all = useProducts()
  const status = useCatalogStatus()
  const id = new URLSearchParams(window.location.search).get('id') || FALLBACK
  const p = all.find((x) => x.id === id && isDoor(x))
  if (!p) {
    return (
      <div className="rb r6 r6-door" id="top">
        <Header current="doors" />
        {status === 'loading' ? (
          <div className="r6-hold" />
        ) : (
          <section className="r6-missing">
            <h1 className="r6-title">No such door.</h1>
            <p className="r6-sub">It may have been taken off the catalogue.</p>
            <a className="r6-btn r6-btn--ink" href={href('doors')}>
              See every door
            </a>
          </section>
        )}
        <Foot />
      </div>
    )
  }
  return <DoorPage key={p.id} p={p} />
}

/* ------------------------------------------------------------------ the size controls (the live site's, restyled) */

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
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="r6-dim">
      <div className="r6-dim__head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          <b>{formatInches(value)}</b> {formatFtIn(value)}
        </output>
      </div>
      <div className="r6-dim__row">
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
          style={{ '--pct': `${pct}%` } as CSSProperties}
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
      <div className="r6-dim__ends" aria-hidden="true">
        <span>{formatFtIn(min)}</span>
        <span>{formatFtIn(max)}</span>
      </div>
    </div>
  )
}

function Chips<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: { id: T; label: string; note?: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset className="r6-chips">
      <legend>{legend}</legend>
      <div role="radiogroup" aria-label={legend}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}>
            <span>{o.label}</span>
            {o.note && <small>{o.note}</small>}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/* ------------------------------------------------------------------ the page */

function DoorPage({ p }: { p: Product }) {
  const book = usePriceBook()
  const pricing = pricingOf(p)
  const [cfg, setCfg] = useState<DoorConfig | null>(() => (pricing ? defaultConfig(pricing, book) : null))
  // a door with no rate card still takes a size: it goes in the WhatsApp message
  const [size, setSize] = useState({ heightIn: 84, widthIn: 33 })
  const cover = coverOf(p)
  const leaf = cleanLeaf(p)

  // the price book can land (live read) under an open page: keep every choice valid against it
  const live = pricing && cfg ? normalizeConfig(pricing, book, cfg) : null
  const quote = pricing && live ? calcPrice(pricing, book, live) : null
  const h = live?.heightIn ?? size.heightIn
  const w = live?.widthIn ?? size.widthIn
  const setDims = (next: { heightIn?: number; widthIn?: number }) => {
    if (live) setCfg({ ...live, ...next })
    else setSize((s) => ({ ...s, ...next }))
  }
  const limits = book.limits
  const ticks = COMMON_SIZES.filter(
    (s) =>
      s.heightIn >= limits.height.min &&
      s.heightIn <= limits.height.max &&
      s.widthIn >= limits.width.min &&
      s.widthIn <= limits.width.max,
  )
  const on = ticks.find((s) => s.heightIn === h && s.widthIn === w)
  const rupee = (n: number) => (n > 0 ? `+${fmtINR(n)}` : n < 0 ? `−${fmtINR(-n)}` : 'Included')

  const message = [
    `Hello Patidar Doors, I would like this door: ${p.name}.`,
    `Size: ${formatSizeLabel(h, w)} (${formatSizeInches(h, w)}).`,
    pricing && live ? describeConfig(pricing, book, live) + '.' : '',
    quote ? `The website shows ${fmtINROrder(quote.total)}.` : 'Please send me a rate.',
    'When can I see it at the store?',
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <div className="rb r6 r6-door" id="top">
      <Header current="doors" />
      <section className="r6-pdp" aria-labelledby="r6-door-h">
        <div className="r6-pdp__pic">
          {cover ? (
            <img src={cover.src} srcSet={cover.srcSet} sizes="(min-width: 901px) 50vw, 100vw" width={cover.w} height={cover.h} alt={cover.alt} />
          ) : (
            <div className="r6-pdp__none">
              <CategoryArt page="doors" />
              <span>The photo of this door is still to come.</span>
            </div>
          )}
        </div>
        <div className="r6-pdp__info">
          <a className="r6-back" href={href('doors')}>
            ← Every door
          </a>
          <h1 id="r6-door-h" className="r6-pdp__name">
            {p.name}
          </h1>
          <p className="r6-pdp__tag">{p.tag}</p>
          {quote ? (
            <div className="r6-price" aria-live="polite">
              <span className="r6-price__n">{fmtINR(quote.total)}</span>
              <span className="r6-price__note">
                for {formatSizeLabel(h, w)}, made and fitted · a placeholder rate, for the prototype
              </span>
            </div>
          ) : (
            <p className="r6-price__note">Rates for this door are given at the store or on WhatsApp.</p>
          )}

          <fieldset className="r6-size">
            <legend>Your doorway, to the quarter inch</legend>
            <Dim
              label="Height"
              value={h}
              min={limits.height.min}
              max={limits.height.max}
              onChange={(v) => setDims({ heightIn: v })}
            />
            <Dim
              label="Width"
              value={w}
              min={limits.width.min}
              max={limits.width.max}
              onChange={(v) => setDims({ widthIn: v })}
            />
            <div className="r6-ticks">
              <span>Common sizes</span>
              {ticks.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on?.id === s.id}
                  title={s.note}
                  onClick={() => setDims({ heightIn: s.heightIn, widthIn: s.widthIn })}
                >
                  {s.label}
                  <small>{s.note}</small>
                </button>
              ))}
            </div>
            {quote && (
              <p className="r6-hint">
                {quote.panel
                  ? quote.snapped
                    ? `Cut from a ${quote.panel.heightIn}″ × ${quote.panel.widthIn}″ board (${quote.panel.sqft} sq ft). That board is what you pay for, so the price holds steady until your size needs the next one up.`
                    : `A stock ${quote.panel.heightIn}″ × ${quote.panel.widthIn}″ board (${quote.panel.sqft} sq ft), cut with nothing wasted.`
                  : `Priced on the exact size: ${quote.area} sq ft.`}{' '}
                We confirm the exact size when we measure your doorway, for free.
              </p>
            )}
          </fieldset>

          {pricing &&
            live &&
            pricing.groups
              .filter((g) => g.choices.length > 1)
              .map((g) => (
                <Chips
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
                  value={live.choices[g.id] ?? g.choices[0].id}
                  onChange={(v) => setCfg({ ...live, choices: { ...live.choices, [g.id]: v } })}
                />
              ))}

          {quote && (
            <details className="r6-break">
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
                <li className="r6-break__total">
                  <span>Total, fitted</span>
                  <b>{fmtINR(quote.total)}</b>
                </li>
              </ul>
            </details>
          )}

          <div className="r6-pdp__ctas">
            <a className="r6-btn r6-btn--ink r6-btn--big" href={whatsappLink(message)}>
              Send this size on WhatsApp
            </a>
            <a className="r6-btn r6-btn--line" href={site.mapsUrl}>
              See it at the store
            </a>
          </div>
          {p.specs.length > 0 && (
            <ul className="r6-specs" aria-label="About this door">
              {p.specs.slice(0, 5).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </div>
      </section>
      {leaf && <Nameplate p={p} leaf={leaf} />}
      <Visit title="Then come and see it for real." />
      <Foot note="the nameplate is a render, only a way to picture it" />
    </div>
  )
}

/* ------------------------------------------------------------------ H on this door */

const PLATE = '/reboot/frames/r6/plate'
const LEAF_MM = 2100 // the leaf photographs carry no size: a standard 7 ft leaf
const PIC_MM: [number, number] = [360, 144] // what the plate render covers (plate.json picture_mm)
const PLACEHOLDER = 'Your name here'
const NUDGE: Record<string, [number, number]> = {
  ArrowLeft: [-20, 0],
  ArrowRight: [20, 0],
  ArrowUp: [0, -20],
  ArrowDown: [0, 20],
}
const MAX = 24

interface PlateSet {
  base: HTMLImageElement
  enamel: HTMLImageElement
  plate: PlateData
}
const img = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image()
    i.crossOrigin = 'anonymous' // a leaf from /admin lives on Supabase; the picture is read back to share it
    i.onload = () => ok(i)
    i.onerror = no
    i.src = src
  })

/** The part of the leaf the picture shows, in mm from the leaf's top-left. */
function windowFor(leafW: number, wide: boolean) {
  const w = Math.min(leafW, wide ? 1000 : 760)
  const h = w * 1.25
  return { w, h }
}

function Nameplate({ p, leaf }: { p: Product; leaf: ProductImage }) {
  const [wide] = useState(isWide)
  const [name, setName] = useState('')
  const [style, setStyle] = useState<Style>('serif')
  const [set, setSet] = useState<PlateSet | null>(null)
  const [door, setDoor] = useState<HTMLImageElement | null>(null)
  const [fonts, setFonts] = useState(false)
  const [sent, setSent] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const pic = useRef<HTMLDivElement>(null)
  const plateCv = useRef<HTMLCanvasElement | null>(null)
  const blob = useRef<Blob | null>(null)
  const text = name.trim() || PLACEHOLDER

  const leafW = (LEAF_MM * leaf.w) / leaf.h
  const view = useMemo(() => {
    const { w, h } = windowFor(leafW, wide)
    // the plate at eye level, 1.5 m off the floor, in the middle of the leaf; the picture framed around it
    const y = LEAF_MM - 1500
    return {
      w,
      h,
      left: Math.min(Math.max(leafW / 2 - w / 2, 0), leafW - w),
      top: Math.min(Math.max(y - h * 0.42, 0), LEAF_MM - h),
    }
  }, [leafW, wide])
  const [at, setAt] = useState({ x: leafW / 2, y: LEAF_MM - 1500 })

  useEffect(() => {
    let alive = true
    void Promise.all([
      fontsReady(),
      document.fonts.load('800 40px Unbounded').catch(() => []),
      document.fonts.load('400 20px "DM Mono"').catch(() => []),
    ]).then(() => alive && setFonts(true))
    Promise.all([
      img(`${PLATE}/base.webp`),
      img(`${PLATE}/enamel.webp`),
      fetch(`${PLATE}/plate.json`).then((r) => r.json() as Promise<PlateData>),
    ])
      .then(([base, enamel, plate]) => alive && setSet({ base, enamel, plate }))
      .catch(() => {})
    img(leaf.src)
      .then((i) => alive && setDoor(i))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [leaf.src])

  // the engraved plate, made once per name and lettering
  useEffect(() => {
    if (!set || !fonts) return
    const c = plateCv.current ?? document.createElement('canvas')
    plateCv.current = c
    c.width = set.plate.size[0]
    c.height = set.plate.size[1]
    const ctx = c.getContext('2d')!
    ctx.clearRect(0, 0, c.width, c.height)
    engrave(ctx, set.base, set.enamel, set.plate, text, style)
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set, fonts, text, style])

  /** The leaf, cropped to the view, with the plate on it; into any canvas, at any size. */
  const paint = (ctx: CanvasRenderingContext2D, W: number, H: number) => {
    if (!door) return
    const k = W / view.w // px per mm
    const s = door.naturalHeight / LEAF_MM // leaf px per mm
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(door, view.left * s, view.top * s, view.w * s, view.h * s, 0, 0, W, H)
    const pc = plateCv.current
    if (!pc || !set) return
    const pw = PIC_MM[0] * k
    const ph = PIC_MM[1] * k
    ctx.drawImage(pc, (at.x - view.left) * k - pw / 2, (at.y - view.top) * k - ph / 2, pw, ph)
  }
  const draw = () => {
    const cv = canvas.current
    if (!cv) return
    const r = cv.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = Math.round(r.width * dpr)
    const H = Math.round(r.height * dpr)
    if (!W || !H) return
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    const ctx = cv.getContext('2d')!
    ctx.clearRect(0, 0, W, H)
    paint(ctx, W, H)
    if (door && plateCv.current) cv.classList.add('is-ready')
  }
  useEffect(draw)
  const drawNow = useRef(draw)
  drawNow.current = draw
  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const ro = new ResizeObserver(() => drawNow.current())
    ro.observe(cv)
    return () => ro.disconnect()
  }, [])

  // moving the plate: drag it (or the arrow keys); it stays on the part of the leaf in the picture
  const clampAt = (x: number, y: number) => ({
    x: Math.min(Math.max(x, view.left + 160), view.left + view.w - 160),
    y: Math.min(Math.max(y, view.top + 60), view.top + view.h - 60),
  })
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const toMm = (e: PEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: view.left + ((e.clientX - r.left) / r.width) * view.w, y: view.top + ((e.clientY - r.top) / r.height) * view.h }
  }
  // the handle sits over the plate: touches on it move the plate, touches anywhere else scroll the page
  const handle: CSSProperties = {
    left: `${(((at.x - 147 - view.left) / view.w) * 100).toFixed(3)}%`,
    top: `${(((at.y - 43 - view.top) / view.h) * 100).toFixed(3)}%`,
    width: `${((294 / view.w) * 100).toFixed(3)}%`,
    height: `${((86 / view.h) * 100).toFixed(3)}%`,
  }

  // the picture to send, made ahead of the tap: iOS spends the tap's permission on any await before share()
  const postcard = (): Promise<Blob | null> => {
    const W = 1080
    const H = 1350
    const bar = 150
    const cv = document.createElement('canvas')
    cv.width = W
    cv.height = H + bar
    const ctx = cv.getContext('2d')!
    paint(ctx, W, H)
    ctx.fillStyle = '#ffd400'
    ctx.fillRect(0, H, W, bar)
    ctx.fillStyle = '#0b0b0b'
    ctx.font = '800 40px Unbounded, system-ui, sans-serif'
    ctx.fillText('PATIDAR DOORS', 48, H + 66)
    ctx.font = '400 24px "DM Mono", ui-monospace, monospace'
    ctx.fillText(`${p.name}, made to measure`, 48, H + 108)
    ctx.textAlign = 'right'
    ctx.fillText('Opposite IKEA, Nagasandra, Bengaluru', W - 48, H + 108)
    return new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.9))
  }
  useEffect(() => {
    if (!set || !fonts || !door) return
    blob.current = null
    const id = window.setTimeout(() => {
      void postcard().then((b) => {
        blob.current = b
      })
    }, 300)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set, fonts, door, text, style, at])

  const save = (b: Blob, file: string) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(b)
    a.download = file
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    setSent('Saved to your downloads. Send it on WhatsApp from there.')
  }
  const send = () => {
    const file = 'our-door-patidar.jpg'
    const b = blob.current
    if (!b) {
      setSent('One moment…')
      void postcard().then((x) => x && save(x, file))
      return
    }
    const f = new File([b], file, { type: 'image/jpeg' })
    if (!wide && navigator.canShare?.({ files: [f] })) {
      navigator
        .share({ files: [f], text: `Our name on a ${p.name} from Patidar Doors. ${LANDMARK}, Bengaluru.` })
        .then(() => setSent('Sent.'))
        .catch((e: unknown) => {
          if ((e as { name?: string })?.name !== 'AbortError') save(b, file)
        })
      return
    }
    save(b, file)
  }

  return (
    <section className="r6-plate" aria-labelledby="r6-plate-h">
      <div className="r6-plate__copy">
        <h2 id="r6-plate-h" className="r6-h2">
          Your name on it.
        </h2>
        <p>
          Type your family’s name and see it engraved on this door. Every door we make is made for one doorway, so
          this one would be yours. Drag the plate to move it.
        </p>
        <label className="r6-field">
          <span>Family name</span>
          <input
            type="text"
            value={name}
            maxLength={MAX}
            autoComplete="family-name"
            autoCapitalize="words"
            spellCheck={false}
            placeholder="The Raos"
            onFocus={() => {
              // phones: the keyboard takes half the screen; keep the plate in sight
              if (!wide) window.setTimeout(() => pic.current?.scrollIntoView({ block: 'start' }), 350)
            }}
            onChange={(e) => {
              setName(e.target.value)
              setSent('')
            }}
          />
        </label>
        <div className="r6-styles" role="radiogroup" aria-label="Lettering">
          {(['serif', 'caps'] as const).map((s) => (
            <button key={s} type="button" role="radio" aria-checked={style === s} onClick={() => setStyle(s)}>
              {s === 'serif' ? 'Serif' : 'Capitals'}
            </button>
          ))}
        </div>
        <div className="r6-send">
          <button type="button" className="r6-btn r6-btn--ink" onClick={send}>
            {wide ? 'Save the picture' : 'Send it to the family'}
          </button>
          <p>{sent || `The name stays on your ${wide ? 'computer' : 'phone'}.`}</p>
        </div>
      </div>
      <div className="r6-plate__pic" ref={pic}>
        <canvas ref={canvas} role="img" aria-label={`${p.name} with a brass nameplate on it that reads: ${text}.`} />
        <div
          className="r6-plate__handle"
          style={handle}
          tabIndex={0}
          role="slider"
          aria-label="The nameplate's place on the door: drag it, or use the arrow keys"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(((at.y - view.top) / view.h) * 100)}
          aria-valuetext={`${Math.round((LEAF_MM - at.y) / 10)} cm off the floor`}
          onPointerDown={(e) => {
            const m = toMm(e)
            drag.current = { dx: at.x - m.x, dy: at.y - m.y }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!drag.current) return
            const m = toMm(e)
            setAt(clampAt(m.x + drag.current.dx, m.y + drag.current.dy))
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onKeyDown={(e) => {
            const d = NUDGE[e.key]
            if (!d) return
            e.preventDefault()
            setAt(clampAt(at.x + d[0], at.y + d[1]))
          }}
        />
      </div>
    </section>
  )
}

