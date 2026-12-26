// PROTOTYPE round 6 · Ply. The owner: "something like the B hero page but more creative. Example we can stack
// different types and thickness of ply's stacked like 18mm, 16mm, 25mm, 12mm, 9mm, 6mm." So six offcuts, one of each
// thickness, stacked with their cut edges showing; when the stack comes into view it fans open by itself, like a
// hand of cards, and then it is yours to turn: across it with the cursor on a computer, a sideways drag on a phone,
// and a slow turn by itself when left alone (B's orbit). Each sheet's thickness rides on its front edge, from the
// positions the render wrote for every frame (tools/render/r6/plystack.py → hotspots.json). Reduced motion: the stack
// open, square on, still. Then the ply the catalogue carries, by section.
import { useEffect, useRef, useState } from 'react'
import { isWide, prefersReduced } from '../lib/film'
import { createSeq, frameUrls } from '../lib/seq'
import { bySection, inWorld, useProducts } from './data'
import { Foot, Header, ProductRows, Visit, WA } from './Shell'
import './r6.css'

const DIR = '/reboot/frames/r6/ply'
const FAN = 36
const ORBIT = 49
const MID = 24 // the orbit's middle frame is the fan's last
const FAN_MS = 2400
const NOTE: Record<number, string> = { 25: 'Blockboard' }
/** phones: the picture is shown 1.35× (r6.css), so the labels move out from the middle by as much */
const ZOOM = 1.35

interface Spots {
  mm: number[]
  spots: { fan: Record<string, number[][]>; orbit: Record<string, number[][]> }
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

export function Ply() {
  const all = useProducts()
  const ply = inWorld(all, 'ply')
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLSpanElement | null)[]>([])
  const [wide] = useState(isWide)
  const [still] = useState(prefersReduced)
  const [mm, setMm] = useState<number[]>([25, 18, 16, 12, 9, 6])
  const [open, setOpen] = useState(still)

  useEffect(() => {
    const st = stage.current
    const cv = canvas.current
    if (!st || !cv) return
    const set = wide ? 'desk' : 'phone'
    const seq = createSeq(cv, [...frameUrls(`${DIR}/${set}/fan`, FAN), ...frameUrls(`${DIR}/${set}/orbit`, ORBIT)], {
      start: still ? FAN + MID : 0,
    })
    let spots: Spots | null = null
    let alive = true
    let raf = 0
    // where we are: in the fan (0..FAN-1) or on the orbit (0..ORBIT-1)
    let phase: 'shut' | 'fan' | 'orbit' = still ? 'orbit' : 'shut'
    let f = still ? MID : 0
    let target = MID
    let hover = false
    let dragX = -1
    let dragF = 0
    let idleFrom = 0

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
        setMm(s.mm)
        seq.ready.then(draw)
      })
      .catch(() => {})
    seq.ready.then(draw)
    window.addEventListener('resize', draw)
    if (still) {
      return () => {
        alive = false
        window.removeEventListener('resize', draw)
        seq.destroy()
      }
    }

    // the orbit: follows the cursor or the finger; left alone, it turns slowly by itself
    const loop = (now: number) => {
      if (!alive) return
      if (phase === 'orbit') {
        if (!hover && dragX < 0 && now > idleFrom) {
          const t = (now - idleFrom) / 1000
          target = MID + Math.sin(t * 0.4) * 16
        }
        f += (target - f) * 0.09
        draw()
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
  }, [wide, still])

  return (
    <div className={`rb r6 r6-ply${still ? ' is-still' : ''}`} id="top">
      <Header current="ply" />
      <section className="r6-plyhero" aria-labelledby="r6-ply-h">
        <div className="r6-plyhero__copy">
          <h1 id="r6-ply-h" className="r6-title">
            Ply, 6 to 25 mm.
          </h1>
          <p className="r6-sub">
            Every thickness in one stack: commercial ply, 710 marine grade, calibrated ply and blockboard.{' '}
            {wide ? 'Move across it to turn it.' : 'Drag sideways to turn it.'}
          </p>
          <div className="r6-ctas">
            <a className="r6-btn r6-btn--ink" href="#ply">
              See the ply
            </a>
            <a className="r6-btn r6-btn--line" href={WA}>
              WhatsApp us
            </a>
          </div>
        </div>
        <div className={`r6-plyhero__stage${open ? ' is-open' : ''}`} ref={stage}>
          <img
            className="r6-plyhero__poster"
            src={`${DIR}/${wide ? 'desk' : 'phone'}/${still ? `orbit/0${MID}` : 'fan/000'}.webp`}
            alt=""
          />
          <canvas
            ref={canvas}
            role="img"
            aria-label={`Six offcuts of plywood stacked and fanned open, their cut edges showing: ${mm.map((m) => `${m} mm`).join(', ')}.`}
          />
          {mm.map((m, i) => (
            <span
              key={m}
              className={`r6-plyhero__label${i % 2 ? ' is-far' : ''}`}
              style={{ transitionDelay: `${i * 70}ms` }}
              ref={(el) => {
                labels.current[i] = el
              }}
              aria-hidden="true"
            >
              <b>{m} mm</b>
              {NOTE[m] && <span className="r6-plyhero__note">{NOTE[m]}</span>}
            </span>
          ))}
        </div>
      </section>
      <section className="r6-list" id="ply" aria-labelledby="r6-plylist-h">
        <div className="r6-list__head">
          <h2 id="r6-plylist-h" className="r6-h2">
            The ply.
          </h2>
          <p>{ply.length} boards, by grade. Ask for a rate on WhatsApp, or come and see them at the store.</p>
        </div>
        <ProductRows groups={bySection(ply)} />
      </section>
      <Visit title="Come and see the edges for yourself." />
      <Foot note="the stack is a render; thicknesses as the owner listed them" />
    </div>
  )
}
