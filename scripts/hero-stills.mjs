/* The still pictures the two 3D openings start from (the home page's door, the row of doors in the garden): each is the
 * scene's own first frame, so nothing moves when the canvas takes over. Run it again after a change to three/hero.ts,
 * three/row.ts or the doors they show:
 *
 *   npm run dev -- --port 5199     (in another terminal)
 *   node scripts/hero-stills.mjs   (BASE=http://localhost:5199)
 *
 * It opens the real pages in Chrome, hides the words and saves what the canvas drew.
 */
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const BASE = process.env.BASE ?? 'http://localhost:5199'
const OUT = 'public/images/hero'
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })

async function still({ path, view, dpr, reduced, box, patch, file, crop, quality = 82 }) {
  const page = await browser.newPage({
    viewport: view,
    deviceScaleFactor: dpr,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  page.on('pageerror', (e) => console.error(file, e.message))
  await page.addInitScript(() => {
    // keep what was drawn, and keep the very first of it: the door sways as soon as the scene starts
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, o) {
      return get.call(this, kind, /webgl/.test(kind) ? { ...o, preserveDrawingBuffer: true } : o)
    }
    new MutationObserver((ms) => {
      for (const m of ms) if (m.target.matches?.('canvas.is-ready')) window.__first ??= m.target.toDataURL('image/png')
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  if (patch)
    await page.route(patch.url, async (r) => {
      const res = await r.fetch()
      const was = await res.text()
      const now = patch.edit(was)
      if (now === was) throw new Error(`nothing to change in ${patch.url}`)
      await r.fulfill({ response: res, body: now })
    })
  await page.goto(BASE + path)
  await page.addStyleTag({ content: `${box}{position:fixed!important;inset:0!important;z-index:99;width:100vw!important;height:100vh!important;min-height:0!important;max-height:none!important}` })
  await page.waitForFunction(() => window.__first, null, { timeout: 30000 })
  let url = await page.evaluate(() => window.__first)
  if (reduced) {
    await page.waitForTimeout(3000) // it stands still: give the doors at the edges of the picture time to arrive
    url = await page.evaluate((s) => document.querySelector(`${s} canvas`).toDataURL('image/png'), box)
  }
  let img = sharp(Buffer.from(url.split(',')[1], 'base64'))
  const { width, height } = await img.metadata()
  if (crop) img = img.extract({ left: 0, top: 0, width, height: Math.round(height * crop) })
  const info = await img.webp({ quality, effort: 6 }).toFile(`${OUT}/${file}`)
  console.log(`${file}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)} kB`)
  await page.close()
}

/* A phone's first moment. The page shows it by where its door is (home.css, .pd-hero__still): 0.65 of a door over it,
   0.12 under. The camera is where a 390 by 844 phone's is; it looks wider, and the foot is cut off the picture. */
const LOOK = { y: 1.43, z: 5.82 }
const DOOR = 2.1
const up = 1.65 * DOOR - LOOK.y // m from the camera's level to the top of the picture
const down = LOOK.y + 0.12 * DOOR
const fov = (2 * Math.atan(up / LOOK.z) * 180) / Math.PI
const VIEW_H = 980

await Promise.all([
  still({ path: '/', view: { width: 2592, height: 1080 }, dpr: 1, box: '.pd-hero__stage', file: 'home-desk.webp' }),
  still({
    path: '/',
    view: { width: Math.round((VIEW_H * 1.5 * DOOR) / (2 * up)), height: VIEW_H },
    dpr: 1.6,
    box: '.pd-hero__stage',
    patch: {
      url: /three\/hero\.ts/,
      edit: (s) =>
        s.replace(/const fov = wide \? 22 : 30/, `const fov = wide ? 22 : ${fov}`).replace(/const alone = stand\([^\n;]*/, `const alone = ${JSON.stringify(LOOK)}`),
    },
    crop: (up + down) / (2 * up),
    file: 'home-phone.webp',
  }),
])
await Promise.all([
  still({ path: '/doors', view: { width: 2400, height: 1000 }, dpr: 1, reduced: true, box: '.pd-row3d__view', file: 'doors-desk.webp', quality: 78 }),
  still({ path: '/doors', view: { width: 900, height: 750 }, dpr: 1.6, reduced: true, box: '.pd-row3d__view', file: 'doors-phone.webp', quality: 76 }),
])
await browser.close()
