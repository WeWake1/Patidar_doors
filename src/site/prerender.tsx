/** A page's first screen as HTML, made once on the build machine (scripts/build-pages.mjs) and never in a browser. */
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { CartProvider } from '../cart/CartContext'
import { CATALOGUE_SNAPSHOT } from '../data/products'
import { isTestRow } from './lib/data'
import { headHtml } from './lib/heads'
import { loadPage } from './lib/pages'
import { Site } from './Site'

export const products = CATALOGUE_SNAPSHOT.filter((p) => !isTestRow(p.id))
export const head = (path: string) => headHtml(path, products)

export async function body(path: string): Promise<string> {
  await loadPage(path) // its code first, or all there is to write down is the empty space it loads in
  return renderToString(
    <StaticRouter location={path}>
      <div className="pd">
        <CartProvider>
          <Site />
        </CartProvider>
      </div>
    </StaticRouter>,
  )
}
