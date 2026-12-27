import { useSyncExternalStore } from 'react'

/**
 * What kind of screen this is. The two answers every page asks for, live: a
 * tablet turned on its side is a computer from that moment on.
 *
 * On the build machine (scripts/build-pages.mjs writes each page's first paint
 * as HTML) there is no window: the answer there is "a phone, with motion", and
 * the stylesheet alone decides how that HTML looks on a wide screen.
 */
export const WIDE = '(min-width: 901px)'
export const REDUCED = '(prefers-reduced-motion: reduce)'

const matches = (query: string) => typeof window !== 'undefined' && window.matchMedia(query).matches

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', on)
      return () => m.removeEventListener('change', on)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}
export const useWide = () => useMedia(WIDE)
export const useReduced = () => useMedia(REDUCED)

export const isWide = () => matches(WIDE)
export const prefersReduced = () => matches(REDUCED)
