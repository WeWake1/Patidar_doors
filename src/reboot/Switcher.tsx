// PROTOTYPE: the floating bar that flips between design variants (?variant=A..H, or the arrow keys). The arrows
// stay within a round; the round label goes to the next round. Not part of any design. The whole /reboot/ page is
// dev-only (reboot/index.html is not a build input).
import { useEffect, useRef, useState } from 'react'

export interface VariantMeta {
  key: string
  name: string
}
export interface RoundMeta {
  label: string
  variants: VariantMeta[]
}

/** The typefaces being tried (round 6): which one is on, and a way to the next. */
export interface TypeMeta {
  name: string
  n: number
  of: number
  onNext: () => void
}

export function Switcher({ rounds, current, onPick, type }: {
  rounds: RoundMeta[]
  current: string
  onPick: (key: string) => void
  type?: TypeMeta
}) {
  const ri = Math.max(0, rounds.findIndex((r) => r.variants.some((v) => v.key === current)))
  const variants = rounds[ri].variants
  const i = Math.max(0, variants.findIndex((v) => v.key === current))
  const go = (d: number) => onPick(variants[(i + d + variants.length) % variants.length].key)
  const nextRound = rounds[(ri + 1) % rounds.length]

  // a typeface just changed: its name takes the label's place for a moment
  const [said, setSaid] = useState('')
  const was = useRef(type?.name)
  useEffect(() => {
    if (!type?.name || was.current === type.name) return
    was.current = type.name
    setSaid(type.name)
    const t = window.setTimeout(() => setSaid(''), 2600)
    return () => window.clearTimeout(t)
  }, [type?.name])

  const nextType = type?.onNext
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return // a control on the page used the key (round 6's nameplate handle)
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable], [role="slider"]'))
        return
      if (e.key === 'ArrowRight') onPick(variants[(i + 1) % variants.length].key)
      if (e.key === 'ArrowLeft') onPick(variants[(i - 1 + variants.length) % variants.length].key)
      if (e.key === 't' && !e.metaKey && !e.ctrlKey && !e.altKey) nextType?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [i, variants, onPick, nextType])

  return (
    <div className="proto-switcher" role="toolbar" aria-label="Design variant switcher (prototype)">
      <button
        type="button"
        className="proto-switcher__round"
        onClick={() => onPick(nextRound.variants[0].key)}
        aria-label={`${rounds[ri].label}. Switch to ${nextRound.label}`}
        title={`Switch to ${nextRound.label}`}
      >
        {rounds[ri].label}
      </button>
      <button type="button" onClick={() => go(-1)} aria-label="Previous variant">
        ←
      </button>
      <span className="proto-switcher__label" aria-live="polite">
        {said || `${variants[i].key.length === 1 ? `${variants[i].key} · ` : ''}${variants[i].name}`}
      </span>
      <button type="button" onClick={() => go(1)} aria-label="Next variant">
        →
      </button>
      {type && (
        <button
          type="button"
          className="proto-switcher__type"
          onClick={type.onNext}
          aria-label={`Typeface ${type.n} of ${type.of}: ${type.name}. Next typeface`}
          title={`${type.name} (T for the next)`}
        >
          Aa {type.n}/{type.of}
        </button>
      )}
    </div>
  )
}
