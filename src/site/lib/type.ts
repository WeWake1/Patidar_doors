/**
 * Typefaces to choose from. /type shows them side by side, and ?type=<id> on any page sets the whole site in one, for as
 * long as the tab is open (type.css says how each is set). They come from Google Fonts, and only when asked for; the one
 * the site is set in is our own copy (scripts/fetch-site-fonts.mjs).
 */
import './type.css'

export interface Face {
  id: string
  name: string
  /** its place in the choice, in words the owner can use */
  why: string
  by: string
  /** Google Fonts' query; none for the site's own */
  query?: string
}

export const FACES: Face[] = [
  {
    id: 'akt',
    name: 'Akt',
    why: 'My pick, and what the site is set in now. Plain, confident and quiet, the way the best furniture makers write: the wood does the talking. It is new, so hardly any other site has it.',
    by: 'Dmitry Grenev, 2026',
  },
  {
    id: 'ysabeau',
    name: 'Ysabeau Office',
    why: 'The most elegant. The proportions of a classic book face with the serifs taken off, so it feels made by hand and still reads as modern.',
    by: 'Christian Thalmann, 2023',
    query: 'family=Ysabeau+Office:wght@400..700',
  },
  {
    id: 'encode',
    name: 'Encode Sans Semi Condensed',
    why: 'Tall and a little narrow, like a door. The nearest to the letters in your own logo, and its headlines can be the biggest on a phone.',
    by: 'Impallari Type, 2017',
    query: 'family=Encode+Sans+Semi+Condensed:wght@400;500;600;700',
  },
  {
    id: 'inter',
    name: 'Inter Tight',
    why: 'The closest to Apple’s own. Nothing to dislike in it, but many other sites use it.',
    by: 'Rasmus Andersson, 2022',
    query: 'family=Inter+Tight:wght@400..700',
  },
  {
    id: 'park',
    name: 'National Park',
    why: 'Drawn from wooden signs whose letters are cut with a router, the tool your own workshop uses. The friendliest of the six.',
    by: 'Andrea Herstowski, Ben Hoepner and Jeremy Shellhorn, 2025',
    query: 'family=National+Park:wght@400..700',
  },
  {
    id: 'newsreader',
    name: 'Newsreader',
    why: 'The only one with serifs: warmer, more like a well made book. Its headlines are light rather than bold.',
    by: 'Production Type, 2020, with Akt for reading',
    query: 'family=Newsreader:opsz,wght@6..72,400..600',
  },
]
const KEY = 'pd-type'

const got = new Map<string, Promise<unknown>>()
/** Fetch a face; resolves when it can be drawn with (or cannot be had: the page then keeps the one it has). */
export function loadFace(f: Face): Promise<unknown> {
  if (!f.query) return Promise.resolve()
  let p = got.get(f.id)
  if (!p) {
    p = new Promise<void>((ok) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = `https://fonts.googleapis.com/css2?${f.query}&display=swap`
      link.onload = link.onerror = () => ok()
      document.head.append(link)
    }).then(() => Promise.all([400, 500, 600].map((w) => document.fonts.load(`${w} 40px "${f.name}"`))).catch(() => {}))
    got.set(f.id, p)
  }
  return p
}

/** The face asked for in the address, or earlier in this tab. */
export async function wearFace() {
  let id = new URLSearchParams(window.location.search).get('type')
  try {
    if (id) sessionStorage.setItem(KEY, id)
    else id = sessionStorage.getItem(KEY)
  } catch {
    // no storage: the address still decides for this page
  }
  const f = FACES.find((x) => x.id === id)
  if (!f?.query) {
    delete document.documentElement.dataset.type
    return
  }
  await loadFace(f)
  document.documentElement.dataset.type = f.id
}
