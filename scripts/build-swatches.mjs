/* The pictures of timber, ply and board that have not been photographed yet: real grain (CC0 textures, see
 * tools/render/textures/README.md), tinted to each wood's colour. They are a guide to colour and grain, not photographs
 * of the stock, and the product page says so. A photograph added in /admin always wins (src/site/Products.tsx).
 *
 *   node scripts/build-swatches.mjs      -> public/images/swatches/<product id>-{240,900}.webp
 *
 * The big textures are not in the repository; tools/render/assets/fetch.mjs says where they come from. */
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const OUT = 'public/images/swatches'
const TEAK = 'tools/render/textures/teak_veneer/teak_veneer_diff_4k.jpg'
const PINE = 'tools/render/textures/Wood092/Wood092_2K-JPG_Color.jpg'
const PLY = 'tools/render/textures/Wood087/Wood087_2K-JPG_Color.jpg'
const W = 900
const H = 675
await mkdir(OUT, { recursive: true })

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** A piece of a texture in another colour: only its light and dark are kept. `grain` is how strongly they show. */
async function tint(file, { left, top, width, height, turn = 0 }, hex, grain = 1, w = W, h = H) {
  let img = sharp(await sharp(file).extract({ left, top, width, height }).toBuffer())
  if (turn) img = img.rotate(turn)
  const { data, info } = await img.resize(w, h, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const n = info.width * info.height
  const lum = new Float32Array(n)
  let mean = 0
  for (let i = 0; i < n; i++) mean += lum[i] = 0.3 * data[i * 3] + 0.59 * data[i * 3 + 1] + 0.11 * data[i * 3 + 2]
  mean /= n
  const to = rgb(hex)
  const out = Buffer.alloc(n * 3)
  for (let i = 0; i < n; i++) {
    const k = (lum[i] / mean) ** grain
    // the darks of a wood are warmer than its lights
    for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.max(0, Math.min(255, to[c] * k ** (1 + c * 0.12)))
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer()
}
async function save(id, png) {
  for (const [w, q] of [[240, 72], [900, 70]])
    await sharp(png).resize(w).webp({ quality: q, effort: 6 }).toFile(`${OUT}/${id}-${w}.webp`)
}

/* ---------------------------------------------------------------- timber: [texture, left, top, width, turned?, colour, grain] */
const T = 1600
const TIMBER = {
  'burmese-teak': [TEAK, 1000, 1500, T, 0, '#ac7842', 1.25],
  'burma-border-teak': [TEAK, 60, 2020, T, 0, '#b98549', 1.1],
  'gana-teak': [TEAK, 200, 200, T, 0, '#c2925a', 1.35],
  'commercial-teak': [TEAK, 2200, 1180, T, 0, '#c9a06b', 0.9],
  'australian-honne': [PINE, 250, 300, 900, 90, '#9d6444', 1.15],
  'malaysian-honne': [PINE, 1050, 900, 900, 90, '#b07d5a', 1.05],
  redsal: [PINE, 700, 60, 800, 90, '#85503e', 1.35],
  whitesal: [PINE, 1100, 200, 860, 90, '#cdb087', 0.9],
  mahagony: [TEAK, 1500, 2520, T, 0, '#784433', 0.95],
  'neem-premium': [PINE, 60, 1000, 900, 90, '#b18657', 1.4],
  'neem-regular': [PINE, 300, 1100, 900, 90, '#c3a077', 1.2],
}
for (const [id, [file, left, top, size, turn, hex, grain]] of Object.entries(TIMBER)) {
  const other = Math.round((size * H) / W)
  const box = turn ? { left, top, width: other, height: size, turn } : { left, top, width: size, height: other }
  await save(id, await tint(file, box, hex, grain))
}

/* ---------------------------------------------------------------- ply: the cut edge, between its two faces */
const face = async (hex, h, top) => tint(TEAK, { left: 300, top, width: 3000, height: Math.max(40, h * 3) }, hex, 0.5, W, h)
async function edge(id, { top, plies, hex, skin, thin = 26 }) {
  const core = await tint(PLY, { left: 100, top, width: 1100, height: plies * 25 }, hex, 0.75, W, H - thin * 2)
  await save(id, await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } })
    .composite([{ input: await face(skin, thin, 700), left: 0, top: 0 }, { input: core, left: 0, top: thin }, { input: await face(skin, thin, 1100), left: 0, top: H - thin }])
    .png().toBuffer())
}
const PLIES = {
  'xtreme-ply': { top: 90, plies: 13, hex: '#cfae80', skin: '#dcb98a' },
  'xplor-ply': { top: 420, plies: 9, hex: '#cdb48c', skin: '#dcc198' },
  'xlent-ply': { top: 700, plies: 11, hex: '#d3b78c', skin: '#dfbf92' },
  'xlent-710-ply': { top: 1010, plies: 13, hex: '#bd9468', skin: '#c99a6c' },
  'xtron-club-prime-710': { top: 1300, plies: 15, hex: '#b78a5e', skin: '#c59363' },
  'xtron-signature-710': { top: 1560, plies: 17, hex: '#ae7f56', skin: '#bf8757' },
  'xtron-calibrated': { top: 240, plies: 13, hex: '#d8c09a', skin: '#e2c79d' },
}
for (const [id, o] of Object.entries(PLIES)) await edge(id, o)

/* blockboard: battens standing side by side between the faces */
{
  const skin = 34
  const parts = [{ input: await face('#d9b585', skin, 700), left: 0, top: 0 }, { input: await face('#d9b585', skin, 1100), left: 0, top: H - skin }]
  const tones = ['#d9b985', '#cfa873', '#e0c596', '#c99d68', '#d7b27d', '#dcbf90']
  for (let i = 0, x = 0; x < W; i++) {
    const w = Math.min([168, 150, 176, 158, 164, 172][i % 6], W - x)
    parts.push({ input: await tint(PINE, { left: 120 + i * 210, top: 160 + i * 130, width: 300, height: 1000 }, tones[i % 6], 1.1, w - 3, H - skin * 2 - 6), left: x, top: skin + 3 })
    x += w
  }
  await save('xtorq-bb', await sharp({ create: { width: W, height: H, channels: 3, background: '#6d5232' } }).composite(parts).png().toBuffer())
}

/* WPC sheet: the thicknesses it comes in, stacked */
{
  const at = [18, 16, 12, 10, 8, 6]
  const scale = (H - 90) / at.reduce((a, b) => a + b, 0)
  const px = Buffer.alloc(W * H * 3)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5
  const edges = []
  for (let y = 45, i = at.length - 1; i >= 0; i--) edges.push([y, (y += at[i] * scale)])
  for (let y = 0; y < H; y++) {
    const board = edges.find(([a, b]) => y >= a && y < b)
    const from = board ? Math.min(y - board[0], board[1] - y) : -1
    for (let x = 0; x < W; x++) {
      const v = !board ? 226 : from < 2.5 ? 150 : 212 + (y - board[0] < 8 ? 10 : 0) + rnd() * 13
      const o = (y * W + x) * 3
      px[o] = v * 0.965
      px[o + 1] = v
      px[o + 2] = v * 0.985
    }
  }
  await save('wpc-sheets', await sharp(px, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer())
}
