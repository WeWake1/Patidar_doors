import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** How far down each visited page was, by its history entry, so Back returns to the same place. */
const memory = new Map<string, number>()
const STORE = 'pd-scroll'
if (typeof window !== 'undefined') {
  try {
    for (const [k, y] of JSON.parse(sessionStorage.getItem(STORE) ?? '[]') as [string, number][]) memory.set(k, y)
  } catch {
    // no memory to be had: every page simply opens at its top
  }
  window.addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify([...memory].slice(-40)))
    } catch {
      // storage refused or full; the visitor loses their place on a reload, nothing else
    }
  })
}
/** Where this history entry was left; 0 when it is new. */
export const leftOff = (key: string) => memory.get(key) ?? 0

/** A new page opens at its top, Back opens it where it was left, and #a-place scrolls to that place. */
export function useScrollMemory() {
  const { key, pathname, hash } = useLocation()
  const type = useNavigationType()
  const at = useRef(key)
  const was = useRef<string | null>(null)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const keep = () => memory.set(at.current, Math.round(window.scrollY))
    window.addEventListener('scroll', keep, { passive: true })
    return () => window.removeEventListener('scroll', keep)
  }, [])

  useLayoutEffect(() => {
    at.current = key
    const samePage = was.current === pathname
    was.current = pathname
    const y = type === 'POP' ? memory.get(key) : undefined
    if (y === undefined) {
      const place = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
      if (place) place.scrollIntoView()
      else if (!samePage) window.scrollTo(0, 0) // a filter changes the address too, but it is still the same page
      return
    }
    // the page may still be growing (a picture without its size, a list from the live catalogue): try for a second
    let raf = 0
    const until = performance.now() + 1000
    const back = () => {
      window.scrollTo(0, y)
      if (Math.abs(window.scrollY - y) > 2 && performance.now() < until) raf = requestAnimationFrame(back)
    }
    back()
    return () => cancelAnimationFrame(raf)
  }, [key, pathname, hash, type])
}

let locks = 0
/** Holds the page still behind an open sheet. */
export function useScrollLock(on: boolean) {
  useLayoutEffect(() => {
    if (!on) return
    const html = document.documentElement
    if (!locks++) {
      html.style.setProperty('--gap', `${window.innerWidth - html.clientWidth}px`) // the scrollbar's width: nothing may jump when it goes
      html.classList.add('is-held')
    }
    return () => {
      if (--locks) return
      html.classList.remove('is-held')
      html.style.removeProperty('--gap')
    }
  }, [on])
}
