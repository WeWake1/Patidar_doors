// PROTOTYPE round 6: the "slight illustration" for each category (the owner: "simple and bold with slight
// illustration of the particular category"), and the NFC page's process steps. Line drawings in ink, one weight,
// each stroke drawn on as it comes into view (pathLength 1, so the CSS needs no lengths). Reduced motion: drawn.
import type { ReactElement } from 'react'
import type { Page } from './nav'

const P = (d: string, extra?: Record<string, string | number>) => <path d={d} pathLength={1} {...extra} />

const ART: Partial<Record<Page, ReactElement>> = {
  // the cut end of a log: its bark, its rings, a check from the pith
  timbers: (
    <>
      {P('M60 9c27 0 51 20 51 50 0 29-22 52-52 52-29 0-50-22-50-51C9 30 33 9 60 9z')}
      {P('M60 23c19 0 36 15 36 36 0 20-16 37-37 37-20 0-35-16-35-36 0-21 16-37 36-37z')}
      {P('M59 37c12 0 22 10 22 22 0 13-10 23-23 23-12 0-21-10-21-22 0-13 10-23 22-23z')}
      {P('M58 50c5 0 9 4 9 9s-4 9-9 9-9-4-9-9 4-9 9-9z')}
      {P('M60 58 88 22', { className: 'r6-ink-accent' })}
    </>
  ),
  // a door standing ajar in its frame
  doors: (
    <>
      {P('M28 10h64v104')}
      {P('M28 10v104')}
      {P('M28 10 70 22v86l-42 6z', { className: 'r6-ink-accent' })}
      {P('M38 30l22 5v26l-22-3zM38 70l22 2v26l-22 3z')}
      {P('M64 62v10')}
    </>
  ),
  // six sheets of ply, fanned open from one corner, each edge a different thickness
  ply: (
    <>
      {P('M14 92h86v12H14z', { className: 'r6-ink-accent' })}
      {P('M18 80l84-4 1 10-84 4z')}
      {P('M22 66l82-9 1 9-82 9z')}
      {P('M26 53l78-14 1 8-78 14z')}
      {P('M30 41l74-19 1 7-74 18z')}
      {P('M34 30l70-23 1 5-70 23z')}
    </>
  ),
  // a door in the rain
  wpc: (
    <>
      {P('M38 18h44v96H38z')}
      {P('M46 28h28v34H46zM46 70h28v34H46z')}
      {P('M18 10l-6 16M26 34l-6 16M100 12l-6 16M108 40l-6 16M16 66l-6 16M104 74l-6 16', { className: 'r6-ink-accent' })}
      {P('M60 112c-4 0-12 1-22 4M60 112c4 0 12 1 22 4')}
    </>
  ),
  // husk grains, and the board they become
  nfc: (
    <>
      {P('M14 40c6-10 16-12 22-6-6 10-16 12-22 6z')}
      {P('M22 62c4-11 14-15 21-10-4 11-14 15-21 10z')}
      {P('M12 82c7-9 17-10 22-3-7 9-17 10-22 3z')}
      {P('M48 60h14m-5-5 5 5-5 5', { className: 'r6-ink-accent' })}
      {P('M72 14h34v94H72z')}
      {P('M80 30h.1M94 40h.1M84 56h.1M98 66h.1M82 82h.1M96 92h.1M88 98h.1', { className: 'r6-dots' })}
    </>
  ),
}

export function CategoryArt({ page }: { page: Page }) {
  return (
    <svg className="r6-art" viewBox="0 0 120 120" aria-hidden="true">
      {ART[page]}
    </svg>
  )
}

/** The arrow, drawn: none of the typefaces being tried has one, and a borrowed letter never matches. */
export const Arrow = ({ back }: { back?: boolean }) => (
  <svg className="r6-arrow" viewBox="0 0 30 16" aria-hidden="true">
    <path d={back ? 'M29 8H2M9 1 2 8l7 7' : 'M1 8h27M21 1l7 7-7 7'} />
  </svg>
)

/** NFC, step by step: husk, ground, bound, formed, made. */
const STEPS: ReactElement[] = [
  <>
    {P('M30 52c10-16 26-19 36-9-10 16-26 19-36 9z')}
    {P('M54 80c10-16 26-19 36-9-10 16-26 19-36 9z')}
    {P('M26 88c9-13 22-15 30-7-9 13-22 15-30 7z', { className: 'r6-ink-accent' })}
  </>,
  <>
    {P('M24 92h72')}
    {P('M40 90c4-8 10-12 20-12s16 4 20 12', { className: 'r6-ink-accent' })}
    {P('M34 50h.1M48 40h.1M62 52h.1M76 42h.1M86 56h.1M42 64h.1M58 66h.1M72 62h.1', { className: 'r6-dots' })}
  </>,
  <>
    {P('M36 30h48l-6 64H42z')}
    {P('M40 60c8 6 16-6 24 0s12 4 16 0', { className: 'r6-ink-accent' })}
    {P('M52 18h16')}
  </>,
  <>
    {P('M20 40h80M20 84h80')}
    {P('M28 52h64v20H28z', { className: 'r6-ink-accent' })}
    {P('M60 14v20m-6-6 6 6 6-6M60 106V90m-6 6 6-6 6 6')}
  </>,
  <>
    {P('M38 14h44v94H38z')}
    {P('M46 24h28v76H46z', { className: 'r6-ink-accent' })}
    {P('M74 60h-6')}
  </>,
]

export function StepArt({ i }: { i: number }) {
  return (
    <svg className="r6-art" viewBox="0 0 120 120" aria-hidden="true">
      {STEPS[i]}
    </svg>
  )
}
