// PROTOTYPE round 6 · the site (14 Dec 2026). The owner's answers to round 5 turned the heroes into a whole site:
// a home page and one page per category, each opening with the concept they picked for it. Seven pages on the
// dev-only /reboot/ page: ?variant=home|timbers|doors|door|ply|wpc|nfc (a door's page takes &id=<product id>).
// Links between them are plain page loads.
export type Page = 'home' | 'timbers' | 'doors' | 'door' | 'ply' | 'wpc' | 'nfc'

export const href = (p: Page, id?: string) => `/reboot/?variant=${p}${id ? `&id=${encodeURIComponent(id)}` : ''}`

/** The five categories, in the owner's order. The lines are the catalogue's; NFC's is to be confirmed. */
export const SECTIONS: { page: Page; name: string; what: string }[] = [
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
