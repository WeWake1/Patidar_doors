import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PEvent } from 'react'
import { config } from '../../config'
import type { Product, ProductImage } from '../../data/products'
import { engrave, fontsReady, type PlateData, type Style } from '../lib/engrave'
import { isWide } from '../lib/env'
import { LANDMARK } from '../lib/links'

const PLATE = '/images/plate'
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

/**
 * Your family's name on this door, in brass. The picture is drawn here on the phone (the door's own photograph, the plate,
 * the name cut into it) and nothing typed ever leaves it unless the visitor sends the picture on.
 */
export function Nameplate({ p, leaf }: { p: Product; leaf: ProductImage }) {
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
    void fontsReady().then(() => alive && setFonts(true))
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
    // in the page's own typeface, whichever that is
    const face = getComputedStyle(canvas.current!).fontFamily
    ctx.fillStyle = '#0b0b0b'
    ctx.fillRect(0, H, W, bar)
    ctx.fillStyle = '#fff'
    ctx.font = `600 40px ${face}`
    ctx.fillText(config.brand, 48, H + 66)
    ctx.font = `400 25px ${face}`
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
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
    <section className="pd-plate" aria-labelledby="pd-plate-h">
      <div className="pd-plate__copy">
        <h2 id="pd-plate-h" className="pd-d pd-big">
          Your name on it.
        </h2>
        <p>
          Type your family’s name and see it engraved in brass on this door. Drag the plate to move it, then send the
          picture home. The plate is only to help you picture it; it is not part of the price.
        </p>
        <label className="pd-field">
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
        <div className="pd-styles" role="radiogroup" aria-label="Lettering">
          {(['serif', 'caps'] as const).map((s) => (
            <button key={s} type="button" role="radio" aria-checked={style === s} onClick={() => setStyle(s)}>
              {s === 'serif' ? 'Serif' : 'Capitals'}
            </button>
          ))}
        </div>
        <div className="pd-send">
          <button type="button" className="pd-btn" onClick={send}>
            {wide ? 'Save the picture' : 'Send it to the family'}
          </button>
          <p>{sent || `The name stays on your ${wide ? 'computer' : 'phone'}.`}</p>
        </div>
      </div>
      <div className="pd-plate__pic" ref={pic}>
        <canvas ref={canvas} role="img" aria-label={`${p.name} with a brass nameplate on it that reads: ${text}.`} />
        <div
          className="pd-plate__handle"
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
