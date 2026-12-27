/* Serves dist/ the way Vercel will: `npm run serve` after a build (PORT=5300 unless told otherwise).
 *
 * `vite preview` answers every address it does not know with the front page. Vercel does not: it reads vercel.json, serves
 * /timbers from timbers.html, sends the listed addresses to app.html or admin.html, and answers the rest with 404.html and a
 * real 404. The pages are built around that, so this is what the end-to-end test runs against.
 */
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = 'dist'
const PORT = Number(process.env.PORT ?? 5300)
const { rewrites } = JSON.parse(await readFile('vercel.json', 'utf8'))
const rules = rewrites.map((r) => ({ from: new RegExp(`^${r.source}$`), to: r.destination }))
const TYPE = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.xml': 'application/xml',
  '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary',
}
const isFile = (f) => stat(f).then((s) => (s.isFile() ? s.size : 0), () => 0)

async function find(path) {
  const page = path === '/' ? '/index' : path.replace(/\/$/, '')
  if (extname(page) && (await isFile(join(DIST, page)))) return [page, 200]
  if (await isFile(join(DIST, `${page}.html`))) return [`${page}.html`, 200]
  const rule = rules.find((r) => r.from.test(path))
  return rule ? [`${rule.to}.html`, 200] : ['/404.html', 404]
}

createServer(async (req, res) => {
  const [name, status] = await find(normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replaceAll('\\', '/'))
  const file = join(DIST, name)
  const type = TYPE[extname(name)] ?? 'application/octet-stream'
  const head = { 'content-type': type, 'cache-control': name.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' }
  if (/text|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
    res.writeHead(status, { ...head, 'content-encoding': 'gzip' })
    return res.end(gzipSync(await readFile(file)))
  }
  const size = await isFile(file)
  // a film is asked for in pieces: Safari plays nothing from a server that cannot do this
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : size - Number(range[2])
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
    res.writeHead(206, { ...head, 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 })
    return createReadStream(file, { start, end }).pipe(res)
  }
  res.writeHead(status, { ...head, 'accept-ranges': 'bytes', 'content-length': size })
  createReadStream(file).pipe(res)
}).listen(PORT, () => console.log(`dist/ on http://localhost:${PORT}`))
