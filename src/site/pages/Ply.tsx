import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { bySection, inWorld, useProducts } from '../lib/data'
import { useReduced, useWide } from '../lib/env'
import { WA } from '../lib/links'
import { createSeq, frameUrls } from '../lib/seq'
import { ProductRows } from '../Products'
import { Visit } from '../Visit'

/**
 * Six offcuts, one of each thickness, stacked with their cut edges showing. When the stack comes into view it fans open
 * by itself, like a hand of cards, and then it is the visitor's to turn: across it with the cursor on a computer, a
 * sideways drag on a phone, a slow turn by itself when left alone. Each thickness rides on its own sheet's edge, from the
 * positions the render wrote for every frame (tools/render/r6/plystack.py, hotspots.json).
 */
const DIR = '/frames/ply'
const FAN = 36
const ORBIT = 49
const MID = 24 // the orbit's middle frame is the fan's last
const FAN_MS = 2400
const SHEETS = [25, 18, 16, 12, 9, 6]
const NOTE: Record<number, string> = { 25: 'Blockboard' }
/** phones: the picture is shown 1.35 times its size (site.css), so the labels move out from the middle by as much */
const ZOOM = 1.35

interface Spots {
  mm: number[]
  spots: { fan: Record<string, number[][]>; orbit: Record<string, number[][]> }
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

function Stack() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const wide = useWide()
  const reduced = useReduced()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const st = stage.current
    const cv = canvas.current
    if (!st || !cv) return
    setOpen(reduced)
    const set = wide ? 'desk' : 'phone'
    const seq = createSeq(cv, [...frameUrls(`${DIR}/${set}/fan`, FAN), ...frameUrls(`${DIR}/${set}/orbit`, ORBIT)], {
      start: reduced ? FAN + MID : 0,
    })
    let spots: Spots | null = null
    let alive = true
    let raf = 0
    // where we are: in the fan (0..FAN-1) or on the orbit (0..ORBIT-1)
    let phase: 'shut' | 'fan' | 'orbit' = reduced ? 'orbit' : 'shut'
    let f = reduced ? MID : 0
    let target = MID
    let hover = false
    let dragX = -1
    let dragF = 0
    let idleFrom = 0
    let seen = false // nothing is drawn while the stack is off the screen

    const place = () => {
      if (!spots) return
      const key = phase === 'orbit' ? 'orbit' : 'fan'
      spots.mm.forEach((_, i) => {
        const el = labels.current[i]
        const track = spots!.spots[key][String(i)]
        if (!el || !track) return
        const i0 = Math.min(Math.floor(f), track.length - 1)
        const i1 = Math.min(i0 + 1, track.length - 1)
        const t = f - i0
        const ax = track[i0][0] + (track[i1][0] - track[i0][0]) * t
        const ay = track[i0][1] + (track[i1][1] - track[i0][1]) * t
        const p = seq.map(ax, ay)
        const z = wide ? 1 : ZOOM
        el.style.left = `${((0.5 + (p.x - 0.5) * z) * 100).toFixed(2)}%`
        el.style.top = `${((0.5 + (p.y - 0.5) * z) * 100).toFixed(2)}%`
      })
    }
    const draw = () => {
      seq.show(phase === 'orbit' ? FAN + f : f)
      place()
    }
    fetch(`${DIR}/${set}/hotspots.json`)
      .then((r) => r.json() as Promise<Spots>)
      .then((s) => {
        if (!alive) return
        spots = s
        seq.ready.then(draw)
      })
      .catch(() => {})
    seq.ready.then(draw)
    window.addEventListener('resize', draw)
    if (reduced) {
      return () => {
        alive = false
        window.removeEventListener('resize', draw)
        seq.destroy()
      }
    }

    // the orbit: follows the cursor or the finger; left alone, it turns slowly by itself
    const loop = (now: number) => {
      if (!alive) return
      if (phase === 'orbit' && seen) {
        if (!hover && dragX < 0 && now > idleFrom) {
          const t = (now - idleFrom) / 1000
          target = MID + Math.sin(t * 0.4) * 16
        }
        f += (target - f) * 0.09
        if (Math.abs(target - f) > 0.004) draw()
      }
      raf = requestAnimationFrame(loop)
    }
    const fan = () => {
      phase = 'fan'
      const t0 = performance.now()
      const step = (now: number) => {
        if (!alive) return
        const t = Math.min((now - t0) / FAN_MS, 1)
        f = easeInOut(t) * (FAN - 1)
        draw()
        if (t < 1) {
          raf = requestAnimationFrame(step)
          return
        }
        phase = 'orbit'
        f = MID
        target = MID
        idleFrom = performance.now() + 1800
        setOpen(true)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(step)
    }
    let started = false
    const io = new IntersectionObserver(
      (es) => {
        seen = es[es.length - 1].isIntersecting
        if (!started && es.some((e) => e.intersectionRatio > 0.55)) {
          started = true
          seq.done.then(() => alive && fan())
        }
      },
      { threshold: [0, 0.55, 1] },
    )
    io.observe(st)

    const onMove = (e: PointerEvent) => {
      if (phase !== 'orbit') return
      const r = st.getBoundingClientRect()
      if (dragX >= 0) {
        target = Math.min(Math.max(dragF - ((e.clientX - dragX) / r.width) * ORBIT * 1.2, 0), ORBIT - 1)
        return
      }
      if (e.pointerType !== 'mouse') return
      hover = true
      target = ((e.clientX - r.left) / r.width) * (ORBIT - 1)
    }
    const onLeave = () => {
      hover = false
      idleFrom = performance.now() + 1200
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || phase !== 'orbit') return
      dragX = e.clientX
      dragF = f
    }
    const onUp = () => {
      if (dragX < 0) return
      dragX = -1
      idleFrom = performance.now() + 2500
    }
    st.addEventListener('pointermove', onMove)
    st.addEventListener('pointerleave', onLeave)
    st.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      io.disconnect()
      st.removeEventListener('pointermove', onMove)
      st.removeEventListener('pointerleave', onLeave)
      st.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('resize', draw)
      seq.destroy()
    }
  }, [wide, reduced])

  return (
    <section className="pd-plyhero" aria-labelledby="pd-ply-h">
      <div className="pd-plyhero__copy">
        <h1 id="pd-ply-h" className="pd-d pd-title">
          Ply, 6 to 25 mm.
        </h1>
        <p className="pd-sub">
          Every thickness in one stack: commercial ply, 710 marine grade, calibrated ply and blockboard. Drag sideways to
          turn it.
        </p>
        <div className="pd-ctas">
          <Link className="pd-btn" to="#all">
            See the ply
          </Link>
          <a className="pd-btn pd-btn--line" href={WA} target="_blank" rel="noopener">
            WhatsApp us
          </a>
        </div>
      </div>
      <div className={`pd-plyhero__stage${open ? ' is-open' : ''}`} ref={stage}>
        <picture>
          <source media="(min-width: 901px) and (prefers-reduced-motion: reduce)" srcSet={`${DIR}/desk/orbit/0${MID}.webp`} />
          <source media="(prefers-reduced-motion: reduce)" srcSet={`${DIR}/phone/orbit/0${MID}.webp`} />
          <source media="(min-width: 901px)" srcSet={`${DIR}/desk/fan/000.webp`} />
          <img
            className="pd-plyhero__pic"
            src={`${DIR}/phone/fan/000.webp`}
            alt={`Six offcuts of plywood in a stack, their cut edges showing: ${SHEETS.join(', ')} mm.`}
            fetchPriority="high"
          />
        </picture>
        <canvas ref={canvas} className="pd-plyhero__pic" aria-hidden="true" />
        {SHEETS.map((m, i) => (
          <span
            key={m}
            className={`pd-plyhero__label${i % 2 ? ' is-far' : ''}`}
            style={{ transitionDelay: `${i * 70}ms` }}
            ref={(el) => void (labels.current[i] = el)}
            aria-hidden="true"
          >
            <b>{m} mm</b>
            {NOTE[m] && <span className="pd-plyhero__note">{NOTE[m]}</span>}
          </span>
        ))}
      </div>
    </section>
  )
}

export function Ply() {
  const ply = inWorld(useProducts(), 'ply')
  return (
    <>
      <Stack />
      <section className="pd-list" id="all" aria-labelledby="pd-plylist-h">
        <div className="pd-list__head">
          <h2 id="pd-plylist-h" className="pd-d pd-big">
            The ply.
          </h2>
          <p>{ply.length} boards, by grade. Ask for a rate on WhatsApp, or come and see them at the store.</p>
        </div>
        <ProductRows groups={bySection('ply', ply)} />
      </section>
      <Visit title="Come and see the edges for yourself." />
    </>
  )
}
