// PROTOTYPE round 6 · the home page's second film: how a door gets made, in one shot (tools/render/r6/making.py). It plays
// once by itself when it is mostly on screen, on phones and computers alike (never scroll-driven), and rests on the door
// hung in its doorway. The five steps are real text beside it: the one being shown is lit and its line fills, and a tap
// on any of them goes there. Reduced motion: the last picture, and the film only on request.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { prefersReduced } from '../lib/film'

const FILM = '/reboot/films/r6/making'
/** When each step begins, in seconds: STEPS in making.py. Only what the owner has confirmed (decisions, round 1 Q9). */
const STEPS: [number, string][] = [
  [0, 'Bought whole, as a log.'],
  [1.5, 'Sawn in our own yard.'],
  [4, 'Seasoned to resist warping.'],
  [6.1, 'Pressed and finished in our factory.'],
  [9.3, 'Hung in your doorway.'],
]
const END = 12
const stepAt = (t: number) => STEPS.findLastIndex(([from]) => t >= from)
/** The film comes in two shapes: wide for computers and for a phone on its side, tall for a phone held upright (home.css). */
const wide = window.matchMedia('(min-width: 901px), (orientation: landscape)')
const onTurn = (on: () => void) => {
  wide.addEventListener('change', on)
  return () => wide.removeEventListener('change', on)
}

type Rest = 'waiting' | 'playing' | 'ended' | 'refused'

export function Making() {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const set = useSyncExternalStore(onTurn, () => wide.matches) ? 'desk' : 'phone'
  const [reduced] = useState(prefersReduced)
  const [rest, setRest] = useState<Rest>(reduced ? 'refused' : 'waiting')
  const [step, setStep] = useState(-1)
  const [near, setNear] = useState(false) // fetched a screen ahead, so a phone that never gets here never pays for it

  const play = (from?: number) => {
    const v = video.current
    if (!v) return
    if (from !== undefined) v.currentTime = from
    v.play().catch(() => setRest('refused')) // low-power mode: the picture stands, and the button plays it
  }

  useEffect(() => {
    const v = video.current
    const el = box.current
    if (!v || !el) return
    v.muted = true
    let over = reduced // it has had its turn
    let raf = 0
    const tick = () => {
      const i = Math.max(stepAt(v.currentTime), 0)
      const [a, b] = [STEPS[i][0], STEPS[i + 1]?.[0] ?? END]
      const li = list.current?.children[i] as HTMLElement | undefined
      li?.style.setProperty('--p', ((v.currentTime - a) / (b - a)).toFixed(3))
      setStep(i)
      raf = requestAnimationFrame(tick)
    }
    const on = () => {
      cancelAnimationFrame(raf)
      setRest('playing')
      tick()
    }
    const off = () => cancelAnimationFrame(raf)
    const done = () => {
      off()
      over = true
      setRest('ended')
      setStep(-1)
    }
    v.addEventListener('playing', on)
    v.addEventListener('pause', off)
    v.addEventListener('ended', done)
    const ahead = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return
        ahead.disconnect()
        setNear(true)
      },
      { rootMargin: '100% 0px' },
    )
    ahead.observe(el)
    const seen = new IntersectionObserver(
      (es) => {
        const r = es[es.length - 1].intersectionRatio
        if (r === 0) v.pause()
        else if (r >= 0.6 && !over && v.paused) v.play().catch(() => setRest('refused'))
      },
      { threshold: [0, 0.6] },
    )
    seen.observe(el)
    return () => {
      off()
      ahead.disconnect()
      seen.disconnect()
      v.removeEventListener('playing', on)
      v.removeEventListener('pause', off)
      v.removeEventListener('ended', done)
    }
  }, [reduced])

  return (
    <section className="r6-make" aria-labelledby="r6-make-h">
      <h2 id="r6-make-h" className="r6-d r6-big">
        From the log to your door.
      </h2>
      <div className="r6-make__film" ref={box}>
        <video
          ref={video}
          src={`${FILM}-${set}.mp4`}
          poster={near ? `${FILM}-${set}-${reduced ? 'last' : 'first'}.webp` : undefined}
          muted
          playsInline
          preload={near ? 'auto' : 'none'}
          aria-label="One shot: a teak log lies in front of an empty doorway. It is sawn into slabs, which are stacked with air between them while a day of sun goes over; five boards stand up, close into one door, take their polish, and the door is hung in the doorway."
        />
        {(rest === 'ended' || rest === 'refused') && (
          <button type="button" className="r6-again" onClick={() => play(0)}>
            {rest === 'ended' ? 'Play again' : 'Play the film'}
          </button>
        )}
      </div>
      <ol className={`r6-make__steps${step < 0 ? '' : ' is-on'}`} ref={list}>
        {STEPS.map(([from, words], i) => (
          <li key={from} className={i === step ? 'is-now' : undefined}>
            <button type="button" className="r6-d" onClick={() => play(from + 0.02)} aria-label={`${words} Show this part of the film`}>
              {words}
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
