// PROTOTYPE round 6 · films the doors page's own live row through its canvas, on a clock stepped one film frame at a
// time, for the home page's second doorway (doorways.sh). Needs `npm run reboot` running.
//   node tools/render/r6/garden.mjs <empty folder> 230 12
// 230 frames, after 12 steps to the left (the row's first doors, the teak ones).
import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright-core')
const [out, frames, back] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome', headless: true })
const p = await b.newPage({ viewport: { width: 640, height: 1000 }, deviceScaleFactor: 1.6 })
await p.addInitScript(() => {
  // our own clock: rAF callbacks run only when __step is called
  let now = 0, q = [], id = 0
  const real = performance.now.bind(performance)
  window.__manual = false
  const raf = window.requestAnimationFrame.bind(window)
  performance.now = () => (window.__manual ? now : real())
  window.requestAnimationFrame = (f) => (window.__manual ? (q.push(f), ++id) : raf((t) => (window.__manual ? q.push(f) : f(t))))
  window.__go = () => { now = real(); window.__manual = true }
  window.__step = (ms) => { now += ms; const r = q; q = []; r.forEach((f) => f(now)) }
  const g = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (t, o) { return g.call(this, t, /webgl/.test(t) ? { ...o, preserveDrawingBuffer: true } : o) }
})
await p.goto('http://localhost:5173/reboot/?variant=doors', { waitUntil: 'load' })
await p.addStyleTag({ content: '.r6-row3d__gl{position:fixed!important;inset:0!important;width:640px!important;height:1000px!important;z-index:99999!important}' })
await p.waitForTimeout(4500)
for (let i = 0; i < +back; i++) { await p.evaluate(() => document.querySelector('.r6-row3d__step').click()); await p.waitForTimeout(80) }
await p.waitForTimeout(2500)
await p.evaluate(() => window.__go())
await p.evaluate(() => { for (let i = 0; i < 260; i++) window.__step(25) }) // past the idle wait
for (let i = 0; i < +frames; i++) {
  const d = await p.evaluate(() => { window.__step(1000 / 24); return document.querySelector('.r6-row3d__gl').toDataURL('image/jpeg', 0.95) })
  fs.writeFileSync(`${out}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'))
}
console.log('done', await p.evaluate(() => document.querySelector('.r6-row3d__name')?.textContent))
await b.close()
