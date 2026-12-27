import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReduced, useWide } from './lib/env'

/**
 * A film as a page's opening. It plays once by itself, muted, on every device, holds its last frame, and has one button
 * to play it again. On phones the words sit in a band above it. Reduced motion: the last frame, still, until the button
 * is pressed.
 *
 * Its files: /films/<film>-{desk,phone}{.mp4,-first.webp,-last.webp}. The picture under it is the film's own first
 * frame, so the page has something to show before there is any video.
 */
export function Film({
  film,
  title,
  sub,
  dark = false,
  alt,
  children,
}: {
  film: string
  title: ReactNode
  sub: ReactNode
  /** light words on a dark film */
  dark?: boolean
  alt: string
  /** the calls to action under the words */
  children?: ReactNode
}) {
  const video = useRef<HTMLVideoElement>(null)
  const wide = useWide()
  const reduced = useReduced()
  const [rest, setRest] = useState(false) // stopped: at its end, or because this phone will not play films by itself
  const [on, setOn] = useState(false) // there is a frame to show
  const file = `/films/${film}`
  const src = `${file}-${wide ? 'desk' : 'phone'}.mp4`

  useEffect(() => {
    const v = video.current
    if (!v) return
    setOn(false)
    v.muted = true
    v.src = src
    if (reduced) {
      v.pause()
      setRest(true)
      return
    }
    setRest(false)
    v.play().catch((e: DOMException) => e.name === 'NotAllowedError' && setRest(true)) // a phone saving its battery
    return () => {
      v.pause()
      v.removeAttribute('src') // stop the download with the page
      v.load()
    }
  }, [src, reduced])

  const play = () => {
    const v = video.current
    if (!v) return
    v.currentTime = 0
    setRest(false)
    v.play().catch(() => setRest(true))
  }
  return (
    <section className={`pd-film ${dark ? 'pd-film--dark' : 'pd-film--light'}`} aria-labelledby="pd-film-h">
      <div className="pd-film__copy">
        <h1 id="pd-film-h" className="pd-d pd-title">
          {title}
        </h1>
        <p className="pd-sub">{sub}</p>
        {children && <div className="pd-ctas">{children}</div>}
      </div>
      <div className="pd-film__pic">
        <picture>
          <source media="(min-width: 901px) and (prefers-reduced-motion: reduce)" srcSet={`${file}-desk-last.webp`} />
          <source media="(prefers-reduced-motion: reduce)" srcSet={`${file}-phone-last.webp`} />
          <source media="(min-width: 901px)" srcSet={`${file}-desk-first.webp`} />
          <img src={`${file}-phone-first.webp`} alt={alt} fetchPriority="high" />
        </picture>
        <video
          ref={video}
          className={on ? 'is-on' : undefined}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onPlaying={() => setOn(true)}
          onEnded={() => setRest(true)}
        />
        {rest && (
          <button type="button" className="pd-again" onClick={play}>
            {reduced && !on ? 'Play the film' : 'Play again'}
          </button>
        )}
      </div>
    </section>
  )
}
