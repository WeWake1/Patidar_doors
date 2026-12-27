import { useEffect, useState, type RefObject } from 'react'

/** True from the moment `box` is within a screen of being seen. For the parts of a page that cost something to fetch. */
export function useNear(box: RefObject<HTMLElement | null>, margin = '100% 0px'): boolean {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el || near) return
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setNear(true), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [box, near, margin])
  return near
}
