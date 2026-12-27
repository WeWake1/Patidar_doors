// PROTOTYPE round 6 · the typefaces to choose from (26 Dec 2026). The owner turned down Unbounded + DM Mono ("I hate it,
// it's not good at all, do proper research and find a few that would fit our site perfectly and show me a few examples").
// Each look is a headline face and a text face; ?type=<id> puts one on the page and the bar's "Aa" button goes to the
// next. How a look is set (size, weight, capitals or not) is type.css. Fonts come from Google Fonts and Fontshare while we
// choose; the chosen pair gets self-hosted, like the live site's.
import './type.css'

export interface Look {
  id: string
  name: string
  css: string[]
  /** what to wait for before showing it: the CSS font shorthand of its two faces */
  faces: string[]
}
const google = (q: string) => `https://fonts.googleapis.com/css2?${q}&display=swap`
// one family a request: asked for two, Fontshare answers with the first alone (26 Dec 2026)
const fontshare = (family: string) => `https://api.fontshare.com/v2/css?f[]=${family}&display=swap`

export const LOOKS: Look[] = [
  {
    id: 'caslon',
    name: 'Libre Caslon Condensed',
    css: [google('family=Libre+Caslon+Condensed:wght@400..700&family=Libre+Franklin:wght@400..700')],
    faces: ['600 40px "Libre Caslon Condensed"', '400 16px "Libre Franklin"'],
  },
  {
    id: 'gambarino',
    name: 'Gambarino',
    css: [fontshare('gambarino@400'), fontshare('general-sans@1'), google('family=Libre+Franklin:wght@400..700')],
    faces: ['400 40px "Gambarino"', '400 16px "General Sans"'],
  },
  {
    id: 'gloock',
    name: 'Gloock',
    css: [google('family=Gloock&family=Hanken+Grotesk:wght@400..700&family=Libre+Franklin:wght@400..700')],
    faces: ['400 40px "Gloock"', '400 16px "Hanken Grotesk"'],
  },
  {
    id: 'gothic',
    name: 'Special Gothic Condensed One',
    css: [google('family=Special+Gothic+Condensed+One&family=Special+Gothic:wdth,wght@75..100,400..700&family=Libre+Franklin:wght@400..700')],
    faces: ['400 40px "Special Gothic Condensed One"', '400 16px "Special Gothic"'],
  },
  {
    id: 'faculty',
    name: 'Faculty Glyphic',
    css: [google('family=Faculty+Glyphic&family=Familjen+Grotesk:wght@400..700&family=Libre+Franklin:wght@400..700')],
    faces: ['400 40px "Faculty Glyphic"', '400 16px "Familjen Grotesk"'],
  },
]
const KEY = 'patidar.proto.type'
const root = document.documentElement

export const lookFromUrl = (): Look => {
  let kept: string | null = null
  try {
    kept = localStorage.getItem(KEY)
  } catch {
    /* private mode: the URL alone decides */
  }
  const id = new URLSearchParams(window.location.search).get('type') ?? kept
  return LOOKS.find((l) => l.id === id) ?? LOOKS[0]
}

const loaded = new Set<string>()
export function loadLook(l: Look): Promise<unknown> {
  for (const href of l.css) {
    if (loaded.has(href)) continue
    loaded.add(href)
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    document.head.append(link)
  }
  return Promise.all(
    l.css.map(
      (href) =>
        new Promise<void>((ok) => {
          const link = document.querySelector<HTMLLinkElement>(`link[href="${CSS.escape(href)}"]`)
          if (!link || link.sheet) return ok()
          link.addEventListener('load', () => ok(), { once: true })
          link.addEventListener('error', () => ok(), { once: true })
        }),
    ),
  )
    .then(() => Promise.all(l.faces.map((f) => document.fonts.load(f))))
    .catch(() => {})
}

/** Puts a look on every round 6 page (null: the versions kept as they were judged, in Unbounded). */
export function setLook(l: Look | null) {
  if (!l) {
    delete root.dataset.type
    return
  }
  root.dataset.type = l.id
  try {
    localStorage.setItem(KEY, l.id)
  } catch {
    /* fine: the URL still carries it */
  }
}
