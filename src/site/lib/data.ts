import { useMemo } from 'react'
import {
  isDoorProduct,
  leafOf,
  sectionsIn,
  type Product,
  type ProductImage,
  type WorldId,
} from '../../data/products'
import { useCatalog, useCatalogStatus } from '../../data/useCatalog'
import { WORLDS } from '../../data/worlds'
import { fmtINR } from '../../lib/format'

/**
 * Rows saved in /admin while trying it out, not products. They are still
 * published in the client's database, and only the client can delete them
 * there; until then the storefront looks past them.
 */
const TEST_ROWS = new Set(['sdfsdfa', 'test', 'trial'])
export const isTestRow = (id: string) => TEST_ROWS.has(id)

/** The catalogue as the pages read it: live once the read lands (Site.tsx starts it). */
export function useProducts(): Product[] {
  const all = useCatalog()
  return useMemo(() => all.filter((p) => !isTestRow(p.id)), [all])
}

export const isDoor = (p: Product) => isDoorProduct(p.world, p.sub)
export const inWorld = (all: Product[], w: WorldId) => all.filter((p) => p.world === w)
/** Every door, the WPC ones included (WPC is what those doors are made of), that has a leaf cut-out. */
export const doorsOf = (all: Product[]) => all.filter((p) => isDoor(p) && leafOf(p))

/** A category's sections in the order the owner set in /admin, then any others as they come. */
export function bySection(world: WorldId, list: Product[]): [string, Product[]][] {
  const order = sectionsIn(world) ?? WORLDS.find((w) => w.id === world)?.subcategories ?? []
  const at = (s: string) => (order.includes(s) ? order.indexOf(s) : order.length)
  const out = new Map<string, Product[]>()
  for (const p of list) out.set(p.sub, [...(out.get(p.sub) ?? []), p])
  return [...out].sort((a, b) => at(a[0]) - at(b[0]))
}

/** A section saved under a stand-in name while trying /admin out ("trial") heads nothing. */
export const sectionTitle = (s: string) => (/^(trial|test)$/i.test(s.trim()) ? 'More' : s)

/** The catalogue is still being re-read, so a product that is not in it yet may only be new. */
const READS_LIVE = !!import.meta.env.VITE_SUPABASE_URL && !!import.meta.env.VITE_SUPABASE_ANON_KEY
export function useStillReading(): boolean {
  const s = useCatalogStatus()
  return s === 'loading' || (s === 'snapshot' && READS_LIVE)
}

/** The still pictures the 3D takes over from are drawn with these doors in front (scripts/hero-stills.mjs). */
export const ROW_STARTS_AT = 'honne-ab-door'

export const priceLine = (p: Product) => (p.price ? `from ${fmtINR(p.price)}` : 'Ask for a rate')

/** Photographs that came with the catalogue and cannot be shown: three carry another company's watermark, and one is a
 *  screenshot of somebody's phone. A door with nothing else says "Photo to come" until the owner adds a picture. */
const NOT_OURS = /\b(room-03|room-20|room-45|main-36)\b/
/** Leaf cut-outs that are not one clean door: two cut from the marked photographs, a group shot, and two cut from a
 *  door with its side panel. */
const NOT_ONE_LEAF = new Set([
  'veneer-designer-door',
  'laminate-designer-door',
  'laminate-cng-door',
  'veneer-cng-door',
  'wpc-digital-veneer-door',
])

/** The product's own photographs, the best first. */
export function photosOf(p: Product): ProductImage[] {
  if (p.visual.kind !== 'photo') return []
  return [p.visual.cover, ...(p.visual.gallery ?? [])].filter((i) => !NOT_OURS.test(i.src))
}
export const coverOf = (p: Product): ProductImage | null => photosOf(p)[0] ?? null

/** A leaf fit to stand as a door in 3D, to carry a nameplate, or to be tried in a doorway. One the owner has cropped in
 *  /admin is always theirs to show. */
export function cleanLeaf(p: Product): ProductImage | null {
  const leaf = leafOf(p)
  if (!leaf) return null
  const shipped = leaf.src.startsWith('/images/leaves/')
  return shipped && NOT_ONE_LEAF.has(p.id) ? null : leaf
}

/**
 * Lines the owner has not confirmed: certificates, test hours, a warranty, a
 * tolerance, fire. They were drafted, not supplied, and a customer can hold a
 * shop to every one of them. Left out until the owner says they are true;
 * reworded in /admin, a line shows again at once (docs/decisions.md, 2026-12-27).
 */
const HELD: Record<string, string | null> = {
  'Lifetime warranty programme': null,
  'Screw-holding certified': null,
  '72-hour boil tested': null,
  'European calibration line': null,
  '±0.2 mm thickness tolerance': null,
  'Waterproof, termite-proof, fire-retardant': 'Waterproof, termite-proof',
}
export const specsOf = (p: Product): string[] =>
  p.specs.flatMap((s) => {
    const held = HELD[s.trim()]
    return held === undefined ? [s] : held ? [held] : []
  })
