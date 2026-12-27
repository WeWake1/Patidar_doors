import { config } from '../../config'
import type { Product } from '../../data/products'
import { coverOf, isDoor, priceLine } from './data'

/** Where the site lives. The bare domain sends every visitor on to this one. */
export const ORIGIN = 'https://www.patidartimbers.com'
/** What a link shows when it is shared and the page has no picture of its own. */
export const SHARE_IMAGE = '/images/share.jpg'

export interface Head {
  title: string
  description: string
  /** the shared link's picture */
  image?: string
  /** one person's own page, or no page at all: not for a search engine */
  noindex?: boolean
}

const PAGES: Record<string, Head> = {
  '/': {
    title: 'Patidar Doors: made-to-measure doors and timber in Bengaluru',
    description:
      'Doors made to your size in our own factory, and the timber, ply, WPC and NFC to go with them. Opposite IKEA and Nagasandra metro station, Tumkur Road, Bengaluru.',
  },
  '/timbers': {
    title: 'Timbers: teak, honne, sal and mahogany',
    description:
      'Burmese and Ghana teak, honne, sal, mahogany and neem, bought as whole logs and sawn in our own yard in Bengaluru. Ask for a rate on WhatsApp.',
  },
  '/doors': {
    title: 'Doors: teak, hardwood, veneer, laminate and membrane',
    description:
      'Every door is made to measure in our own factory. Set your size to the quarter inch and see the price, fitted in Bengaluru.',
  },
  '/ply': {
    title: 'Ply: commercial, 710 marine grade, calibrated, blockboard',
    description: 'Plywood from 6 to 25 mm: commercial ply, 710 marine grade, calibrated ply and blockboard, in Bengaluru.',
  },
  '/wpc': {
    title: 'WPC doors and sheets',
    description: 'WPC doors designed to be waterproof, made to your size, and WPC sheets. See them at our store in Bengaluru.',
  },
  '/nfc': {
    title: 'NFC: natural fibre composite, made from rice husk',
    description: 'Boards and doors made from rice husk. How natural fibre composite is made, and where to see it in Bengaluru.',
  },
  '/shop': {
    title: 'Everything we sell',
    description: 'Every door, timber, ply and WPC product at Patidar Doors, opposite IKEA on Tumkur Road, Bengaluru.',
  },
  '/visit': {
    title: 'Visit the store',
    description:
      'Opposite IKEA and Nagasandra metro station, Tumkur Road, Bengaluru. Open Monday to Saturday, 9am to 7pm. Directions, phone and WhatsApp.',
  },
  '/faq': {
    title: 'Questions, answered',
    description: 'Measurement visits, payment, delivery times, warranty, sizes and cancelling: how ordering a made-to-measure door works.',
  },
  '/policies': {
    title: 'Warranty and policies',
    description: 'Patidar Doors: warranty, measurement visit, payment, delivery and installation, cancellation and refunds.',
  },
  '/checkout': { title: 'Checkout', description: 'Send your order on WhatsApp. Nothing is paid online.', noindex: true },
  '/order-confirmed': { title: 'Send your order', description: 'Your order is ready to send on WhatsApp.', noindex: true },
  '/type': { title: 'Typefaces to choose from', description: 'The same words in six typefaces.', noindex: true },
}

const LOST: Head = { title: 'Page not found', description: 'This page does not exist, or it has moved.', noindex: true }

function headOf(path: string, all: Product[]): Head {
  const to = path.replace(/\/+$/, '') || '/'
  if (PAGES[to]) return PAGES[to]
  const [, kind, id] = to.split('/')
  const p = all.find((x) => x.id === decodeURIComponent(id ?? ''))
  if (!p) return LOST
  if (kind === 'try')
    return { title: `${p.name} in your doorway`, description: `See the ${p.name} in a photo of your own doorway.`, noindex: true }
  if (kind !== 'product') return LOST
  return {
    title: p.name,
    description: isDoor(p)
      ? `${p.tag.replace(/[.\s]+$/, '')}. Made to measure in our own factory${p.price ? `, ${priceLine(p)}` : ''}, fitted in Bengaluru.`
      : `${p.tag.replace(/[.\s]+$/, '')}. Ask for a rate on WhatsApp, or see it at our store in Bengaluru.`,
    image: coverOf(p)?.src,
  }
}

/** What the browser tab, a search engine and a shared link say about an address. */
export function headFor(path: string, all: Product[]): Head {
  const h = headOf(path, all)
  return path === '/' ? h : { ...h, title: `${h.title} | Patidar Doors` }
}

const text = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** The same, as the lines of a page's own file (scripts/build-pages.mjs). */
export function headHtml(path: string, all: Product[]): string {
  const h = headFor(path, all)
  const url = ORIGIN + path
  const image = ORIGIN + (h.image?.startsWith('/') ? h.image : SHARE_IMAGE)
  const lines = [
    `<title>${text(h.title)}</title>`,
    `<meta name="description" content="${text(h.description)}" />`,
    h.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Patidar Doors" />',
    `<meta property="og:title" content="${text(h.title)}" />`,
    `<meta property="og:description" content="${text(h.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:image" content="${image}" />`,
  ]
  // the shop itself, for a search engine's map and opening hours: every fact is in src/config.ts
  if (path === '/' || path === '/visit') lines.push(`<script type="application/ld+json">${JSON.stringify(STORE).replace(/</g, '\\u003c')}</script>`)
  return lines.join('\n    ')
}

const STORE = {
  '@context': 'https://schema.org',
  '@type': 'HomeGoodsStore',
  name: config.brand,
  url: `${ORIGIN}/`,
  image: ORIGIN + SHARE_IMAGE,
  logo: `${ORIGIN}/images/logo/patidar-logo-1200.png`,
  telephone: `+${config.whatsappNumber}`,
  email: config.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: config.storeAddress.split(', Nagasandra, Bengaluru')[0],
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560073',
    addressCountry: 'IN',
  },
  hasMap: config.mapsUrl,
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '09:00',
    closes: '19:00',
  },
}
