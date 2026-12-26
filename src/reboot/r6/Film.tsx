// PROTOTYPE round 6: a Blender film as a page's first screen (round 4's player, in round 6's look). A real MP4
// (H.264, 24 fps, 6 s on a computer and 5 s on a phone), muted and inline so every phone autoplays it; it plays once
// by itself on every device and holds its last frame, with one replay control. On phones the words sit in a band
// above it. Reduced motion: the last frame, still; the replay control plays it on request.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isWide, prefersReduced } from '../lib/film'

const DIR = '/reboot/films/r6'

export function Film({
  film,
  title,
  sub,
  dark,
  alt,
  children,
}: {
  /** its files: reboot/films/r6/<film>-{desk,phone}{.mp4,-first.webp,-last.webp} */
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
  const [wide] = useState(isWide)
  const [reduced] = useState(prefersReduced)
  const [ended, setEnded] = useState(reduced)
  const set = wide ? 'desk' : 'phone'

  useEffect(() => {
    const v = video.current
    if (!v || reduced) return
    v.muted = true
    void v.play().catch(() => setEnded(true)) // autoplay refused (low-power mode): the poster stands, replay plays
  }, [reduced])

  const replay = () => {
    const v = video.current
    if (!v) return
    v.currentTime = 0
    setEnded(false)
    void v.play().catch(() => setEnded(true))
  }

  return (
    <section className={`r6-film ${dark ? 'r6-film--dark' : 'r6-film--light'}`} aria-labelledby="r6-film-h">
      <video
        ref={video}
        className="r6-film__video"
        src={`${DIR}/${film}-${set}.mp4`}
        poster={`${DIR}/${film}-${set}-${reduced ? 'last' : 'first'}.webp`}
        muted
        playsInline
        preload="auto"
        autoPlay={!reduced}
        onEnded={() => setEnded(true)}
        aria-label={alt}
      />
      <div className={`r6-film__copy${reduced ? ' is-still' : ''}`}>
        <h1 id="r6-film-h" className="r6-title">
          {title}
        </h1>
        <p className="r6-sub">{sub}</p>
        {children && <div className="r6-ctas">{children}</div>}
      </div>
      {ended && (
        <button type="button" className="r6-again r6-film__again" onClick={replay} aria-label="Play the film again">
          Play again
        </button>
      )}
    </section>
  )
}
