/* The storefront's own copies of its typefaces: `node scripts/fetch-site-fonts.mjs` (npm run fonts:site).
 *
 * Self-hosted so the first page can preload its one text face and never shows another in its place. Two of these are only
 * for the nameplate (the letters engraved into it), and a browser fetches a face only once something is drawn in it. The
 * site's face has no rupee sign: 'Rupee' is that one glyph out of a face that has it.
 *
 * Google cuts the files, and hands woff2 only to a browser it knows. The admin's faces are fetch-fonts.mjs's business.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
const OUT = fileURLToPath(new URL('../public/fonts/', import.meta.url))
const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'

const FACES = [
  { name: 'Akt', file: 'akt', query: 'family=Akt:wght@400..600', weight: '400 600' },
  { name: 'Rupee', file: 'rupee', query: 'family=Libre+Franklin:wght@400..600&text=%E2%82%B9', weight: '400 600', range: 'U+20B9' },
  { name: 'Gloock', file: 'gloock', query: 'family=Gloock', weight: '400' },
  { name: 'Hanken Grotesk', file: 'hanken-600', query: 'family=Hanken+Grotesk:wght@600', weight: '600' },
]

await mkdir(OUT, { recursive: true })
const get = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!r.ok) throw new Error(`${r.status} for ${url}`)
  return r
}
const rules = []
for (const f of FACES) {
  const css = await (await get(`https://fonts.googleapis.com/css2?${f.query}&display=swap`)).text()
  // one block a subset, each under a comment with its name; a request for a few letters answers with one block and no name
  const latin = css.includes('/* latin */') ? css.slice(css.indexOf('/* latin */')) : css
  const url = latin.match(/url\(([^)]+)\)/)[1]
  const buf = Buffer.from(await (await get(url)).arrayBuffer())
  await writeFile(`${OUT}${f.file}.woff2`, buf)
  const range = f.range ?? latin.match(/unicode-range:\s*([^;]+);/)?.[1] ?? LATIN
  rules.push(`@font-face {
  font-family: '${f.name}';
  font-style: normal;
  font-weight: ${f.weight};
  font-display: swap;
  src: url('/fonts/${f.file}.woff2') format('woff2');
  unicode-range: ${range};
}`)
  console.log(`${String(Math.round(buf.length / 1024)).padStart(4)} kB  ${f.file}.woff2`)
}
await writeFile(
  fileURLToPath(new URL('../src/site/fonts.css', import.meta.url)),
  `/* Written by scripts/fetch-site-fonts.mjs. */\n${rules.join('\n')}\n`,
)
