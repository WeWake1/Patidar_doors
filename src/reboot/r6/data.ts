// PROTOTYPE round 6: the catalogue as the pages read it. The live store's own read (the published rows, the same
// one the live site makes), less the test rows the client saved in /admin while trying it out (CLAUDE.md: they are
// to be deleted there). Every tag and spec is AI-drafted copy and every price a placeholder, as on the live site.
import { useLiveCatalogue } from '../../data/liveCatalog'
import { isDoorProduct, leafOf, type Product, type ProductImage, type WorldId } from '../../data/products'
import { useCatalog } from '../../data/useCatalog'
import { fmtINR } from '../../lib/format'

const TEST_ROWS = new Set(['sdfsdfa', 'test', 'trial'])

/** Call once per page: the catalogue, live when the read lands. */
export function useProducts(): Product[] {
  useLiveCatalogue()
  return useCatalog().filter((p) => !TEST_ROWS.has(p.id))
}

export const isDoor = (p: Product) => isDoorProduct(p.world, p.sub)
export const inWorld = (all: Product[], w: WorldId) => all.filter((p) => p.world === w)
/** Every door, the WPC ones included (WPC is what those doors are made of), that has a leaf cut-out. */
export const doorsOf = (all: Product[]) => all.filter((p) => isDoor(p) && leafOf(p))
export const leafSrc = (p: Product) => leafOf(p)?.src ?? ''

/** Sections in the order the catalogue lists them. */
export function bySection(list: Product[]): [string, Product[]][] {
  const out = new Map<string, Product[]>()
  for (const p of list) out.set(p.sub, [...(out.get(p.sub) ?? []), p])
  return [...out]
}

export const priceLine = (p: Product) => (p.price ? `from ${fmtINR(p.price)}` : 'Ask for a rate')

/** Photographs that carry another company's watermark (docs/decisions.md, "Photography on hand"): never shown here;
 *  the door gets a drawn stand-in until the client's own photo arrives. */
const MARKED = new Set(['veneer-designer-door', 'laminate-designer-door'])
/** Leaf cut-outs that are not one clean door (a group shot; a door cut from a door-and-side-panel photo). With the
 *  two above, these are the five round 2's G left out: a 3D slab or a nameplate needs a whole, clean leaf. */
const NOT_ONE_LEAF = new Set(['laminate-cng-door', 'veneer-cng-door', 'wpc-digital-veneer-door'])

/** The door's own photograph, when it may be shown. */
export function coverOf(p: Product): ProductImage | null {
  if (MARKED.has(p.id) || p.visual.kind !== 'photo') return null
  return p.visual.cover
}
/** A leaf fit to stand as a 3D door or to carry a nameplate. */
export function cleanLeaf(p: Product): ProductImage | null {
  return MARKED.has(p.id) || NOT_ONE_LEAF.has(p.id) ? null : leafOf(p)
}
