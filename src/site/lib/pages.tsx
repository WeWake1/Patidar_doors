import { page, type Page } from './page'

/** Every page and the code it needs. A page's code is fetched as a finger comes down on a link to it (Site.tsx). */
const home = page(() => import('../home/Home').then((m) => m.Home))
const product = page(() => import('../pages/Product').then((m) => m.Product))
const tryIt = page(() => import('../../pages/TryAtHome').then((m) => m.TryAtHome))

export const PAGES: [path: string, page: Page][] = [
  ['/', home],
  ['/timbers', page(() => import('../pages/Timbers').then((m) => m.Timbers))],
  ['/doors', page(() => import('../pages/Doors').then((m) => m.Doors))],
  ['/ply', page(() => import('../pages/Ply').then((m) => m.Ply))],
  ['/wpc', page(() => import('../pages/Wpc').then((m) => m.Wpc))],
  ['/nfc', page(() => import('../pages/Nfc').then((m) => m.Nfc))],
  ['/shop', page(() => import('../pages/Shop').then((m) => m.Shop))],
  ['/visit', page(() => import('../pages/VisitPage').then((m) => m.VisitPage))],
  ['/faq', page(() => import('../pages/Faq').then((m) => m.Faq))],
  ['/policies', page(() => import('../pages/Policies').then((m) => m.Policies))],
  ['/checkout', page(() => import('../pages/Checkout').then((m) => m.Checkout))],
  ['/order-confirmed', page(() => import('../pages/OrderConfirmed').then((m) => m.OrderConfirmed))],
  ['/type', page(() => import('../pages/TypeTrial').then((m) => m.TypeTrial))],
  ['/product/:id', product],
  ['/try/:id', tryIt],
]

const clean = (path: string) => path.replace(/\/+$/, '') || '/'

/** The page an address opens, if it is one of ours. */
export function pageAt(path: string): Page | undefined {
  const to = clean(path)
  if (to.startsWith('/product/')) return product
  if (to.startsWith('/try/')) return tryIt
  return PAGES.find(([p]) => p === to)?.[1]
}
export const loadPage = (path: string): Promise<unknown> => pageAt(path)?.load() ?? Promise.resolve()
