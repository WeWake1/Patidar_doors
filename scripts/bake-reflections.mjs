/* What the doors reflect, made once here instead of in every visitor's browser: three.js otherwise builds it at the start of
 * each scene, which held a slow phone still for the better part of a second.
 *
 *   npm run dev -- --port 5199             (in another terminal)
 *   node scripts/bake-reflections.mjs      (BASE=http://localhost:5199)
 *
 *   public/images/sky/studio-env.webp      three's own photo studio, for the home page
 *   public/images/sky/garden-env.webp      the garden behind the row of doors (from garden-2k.webp)
 *
 * Each is three's CubeUV atlas (PMREMGenerator), its light squeezed into 8 bits by the curve in loadEnv(), three/stage.ts:
 * the two have to agree. Run it again if a new three.js changes the atlas, or the garden's picture changes.
 */
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const BASE = process.env.BASE ?? 'http://localhost:5199'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await browser.newPage()
await page.goto(`${BASE}/faq`)
for (const name of ['studio', 'garden']) {
  const bake = () => page.evaluate(async (name) => {
    const THREE = await import('/@id/three')
    const { RoomEnvironment } = await import('/@id/three/examples/jsm/environments/RoomEnvironment.js')
    const { ENV_MAX, ENV_K } = await import('/src/site/three/stage.ts')
    const renderer = new THREE.WebGLRenderer()
    const pmrem = new THREE.PMREMGenerator(renderer)
    let rt
    if (name === 'studio') rt = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: 128 })
    else {
      const img = new Image()
      img.src = '/images/sky/garden-2k.webp'
      await img.decode()
      const c = Object.assign(document.createElement('canvas'), { width: 512, height: 256 }) // a quarter of its width is the cube's size
      const x = c.getContext('2d')
      x.imageSmoothingQuality = 'high'
      x.drawImage(img, 0, 0, 512, 256)
      const t = new THREE.CanvasTexture(c)
      t.colorSpace = THREE.SRGBColorSpace
      t.mapping = THREE.EquirectangularReflectionMapping
      rt = pmrem.fromEquirectangular(t)
    }
    const { width: w, height: h } = rt
    const half = new Uint16Array(w * h * 4)
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, half)
    const max = ENV_MAX[name]
    const out = new Uint8Array(w * h * 3)
    let top = 0
    for (let i = 0, o = 0; i < half.length; i++) {
      if (i % 4 === 3) continue
      const v = THREE.DataUtils.fromHalfFloat(half[i])
      top = Math.max(top, v)
      out[o++] = Math.round((255 * Math.log2(1 + Math.min(v, max) * ENV_K)) / Math.log2(1 + max * ENV_K))
    }
    let s = ''
    for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode(...out.subarray(i, i + 32768))
    return { w, h, top, max, data: btoa(s) }
  }, name)
  // the dev server reloads the page the first time it meets a new import
  const { w, h, top, max, data } = await bake().catch(() => page.waitForTimeout(2500).then(bake))
  const file = `public/images/sky/${name}-env.webp`
  const { size } = await sharp(Buffer.from(data, 'base64'), { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 94, effort: 6, smartSubsample: true }).toFile(file)
  console.log(`${file}: ${w} × ${h}, ${Math.round(size / 1024)} kB, brightest ${top.toFixed(2)} of ${max}`)
}
await browser.close()
