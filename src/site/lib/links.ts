import { config, whatsappLink } from '../../config'

/** The five things we sell, in the owner's order. Each has a page of its own. */
export type Section = 'timbers' | 'doors' | 'ply' | 'wpc' | 'nfc'

export const SECTIONS: { page: Section; name: string; what: string }[] = [
  {
    page: 'timbers',
    name: 'Timbers',
    what: 'Burmese and Ghana teak, honne, sal, mahogany and neem, sawn in our own yard.',
  },
  { page: 'doors', name: 'Doors', what: 'Teak, hardwood, veneer, laminate and membrane doors, made to measure.' },
  { page: 'ply', name: 'Ply', what: 'Commercial ply, 710 marine grade, calibrated ply and blockboard.' },
  { page: 'wpc', name: 'WPC', what: 'WPC doors and sheets, designed to be waterproof.' },
  { page: 'nfc', name: 'NFC', what: 'Natural fibre composite: boards and doors made from rice husk.' },
]

export const nameOf = (page: string) => SECTIONS.find((s) => s.page === page)?.name ?? 'Catalogue'

/** Every product, door or board, has one page. Links the store has already sent out look like this. */
export const productHref = (id: string) => `/product/${encodeURIComponent(id)}`

export const LANDMARK = 'Opposite IKEA and Nagasandra metro station, Tumkur Road'
export const HOURS = config.hours.replace(' IST', '')

export const WA = whatsappLink(`Hello ${config.brand}, I saw your website and would like to visit the store.`)
export const askFor = (name: string) => whatsappLink(`Hello ${config.brand}, I would like a rate for ${name}.`)
