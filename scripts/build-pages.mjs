/* The last step of `npm run build`: gives every page a file of its own in dist/.
 *
 * The site draws itself in the browser, so on its own it would send each address the same empty page: nothing on a slow
 * phone until all the code has come, no words for a search engine, and the front page's title and picture on every link
 * shared in a WhatsApp chat. So each page's first screen is drawn here, once, and written into its file with its own title,
 * description and picture. The browser shows that at once and the running site takes its place.
 *
 *   dist/index.html, timbers.html, product/burma-teak-door.html ...   the pages (vercel.json serves /timbers from timbers.html)
 *   dist/404.html      an address that is nothing, with a real 404
 *   dist/app.html      the empty page: checkout, try at home, and a product added in /admin since this build
 *   dist/admin.html    the empty page for /admin
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { createServer } from 'vite'

process.env.NODE_ENV = 'production'
const DIST = 'dist'
const template = await readFile(`${DIST}/index.html`, 'utf8')
const manifest = JSON.parse(await readFile(`${DIST}/.vite/manifest.json`, 'utf8'))

/* what a page's code is made of, so the browser asks for all of it at once and not one file after another */
function files(entry, seen = new Set()) {
  const out = { js: [], css: [] }
  const walk = (key) => {
    const c = manifest[key]
    if (!c || seen.has(key)) return
    seen.add(key)
    ;(c.imports ?? []).forEach(walk)
    out.js.push(`/${c.file}`)
    out.css.push(...(c.css ?? []).map((f) => `/${f}`))
  }
  walk(entry)
  return out
}
const SITE = 'src/site/main.tsx'
if (!manifest[SITE]) throw new Error(`${SITE} is not in the build's manifest`)
const CODE = {
  '/': 'src/site/home/Home.tsx',
  '/timbers': 'src/site/pages/Timbers.tsx',
  '/doors': 'src/site/pages/Doors.tsx',
  '/ply': 'src/site/pages/Ply.tsx',
  '/wpc': 'src/site/pages/Wpc.tsx',
  '/nfc': 'src/site/pages/Nfc.tsx',
  '/shop': 'src/site/pages/Shop.tsx',
  '/visit': 'src/site/pages/VisitPage.tsx',
  '/faq': 'src/site/pages/Faq.tsx',
  '/policies': 'src/site/pages/Policies.tsx',
  '/type': 'src/site/pages/TypeTrial.tsx',
}
const PRODUCT = 'src/site/pages/Product.tsx'

function put(html, find, by) {
  const out = html.replace(find, () => by)
  if (out === html) throw new Error(`build-pages: ${find} is not in index.html any more`)
  return out
}
const HEAD = /<!--head-->[\s\S]*<!--\/head-->/
const NOSCRIPT = /<!-- Only the pages that need[\s\S]*?<\/noscript>/

/** The template with a page's own head, its code and, where it has one, its first screen. */
function page({ head, code = [], body }) {
  const seen = new Set()
  const all = [SITE, ...code].map((c) => files(c, seen))
  const links = [
    ...all.flatMap((f) => f.css).map((f) => `<link rel="stylesheet" crossorigin href="${f}">`),
    ...all.flatMap((f) => f.js).filter((f) => !template.includes(f)).map((f) => `<link rel="modulepreload" crossorigin href="${f}">`),
  ]
  let html = put(template, HEAD, head)
  html = put(html, '</head>', `  ${links.join('\n    ')}\n  </head>`)
  if (body) {
    html = put(html, '<div id="root"></div>', `<div id="root">${body}</div>`)
    html = put(html, NOSCRIPT, '')
    // the page is all there without its script, so on a slow line the first picture goes ahead of it
    html = html.replace(/<(script type="module"|link rel="modulepreload")/g, '<$1 fetchpriority="low"')
  }
  return html
}
async function write(path, html) {
  const file = `${DIST}${path === '/' ? '/index' : path}.html`
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

const vite = await createServer({ logLevel: 'error', mode: 'production', server: { middlewareMode: true }, appType: 'custom' })
let n = 0
let most = 0
try {
  const site = await vite.ssrLoadModule('/src/site/prerender.tsx')
  const paths = [...Object.keys(CODE), ...site.products.map((p) => `/product/${p.id}`)]
  for (const path of paths) {
    const body = await site.body(path)
    if (!/<h1/.test(body)) throw new Error(`build-pages: ${path} came out without a heading`)
    most = Math.max(most, body.length)
    await write(path, page({ head: site.head(path), code: [CODE[path] ?? PRODUCT], body }))
    n++
  }
  await write('/404', page({ head: site.head('/no-such-page'), body: await site.body('/no-such-page') }))
} finally {
  await vite.close()
}

const blank = (title) => `<title>${title}</title>\n    <meta name="robots" content="noindex" />`
await write('/app', page({ head: blank('Patidar Doors') }))
// the admin has its own stylesheet, code and typefaces: none of the site's
await write('/admin', put(template.replace(/\s*<link rel="preload" as="font"[^>]*>/, ''), HEAD, blank('Patidar Doors admin')))
await rm(`${DIST}/.vite`, { recursive: true })
console.log(`pages: ${n} written, the longest ${Math.round(most / 1024)} kB, and 404, app, admin`)
