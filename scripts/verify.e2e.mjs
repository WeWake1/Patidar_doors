/* End-to-end check of the site in system Chrome, headless.
 *
 *   npm run build && npm run serve          (in one terminal: dist/, answered the way Vercel answers)
 *   npm run verify:e2e                      (BASE=http://localhost:5300, OUT=a folder for the pictures)
 *   ONLY=order,try npm run verify:e2e       (some of the four groups)
 *
 * It also runs against `npm run dev` (BASE=http://localhost:5199); the steps about the built files are then left out.
 * The groups share nothing, so they run at the same time, each in a browser of its own with an empty localStorage.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

/* Read the live WhatsApp number out of the config rather than pinning a copy here: this assertion silently rotted once
   already, when the placeholder was replaced with the real number. */
const WA_NUMBER = readFileSync(new URL('../src/config.ts', import.meta.url), 'utf8').match(/whatsappNumber:\s*'(\d+)'/)?.[1]
if (!WA_NUMBER) throw new Error('could not read config.whatsappNumber')

const BASE = process.env.BASE ?? 'http://localhost:5300'
const OUT = process.env.OUT ?? '.'
const ONLY = process.env.ONLY?.split(',')
mkdirSync(OUT, { recursive: true })

/* The catalogue is live, and the owner can add a door in /admin while this runs, so its size is a floor and never an
   equality. The floor itself does not move: buildCatalogue() starts from these and the CMS only replaces or adds. */
const LOCAL_COUNT = 37
const LOCAL_DOORS = 15
const FIVE = ['timbers', 'doors', 'ply', 'wpc', 'nfc']
const PHONE = { width: 390, height: 844 }
const DESK = { width: 1440, height: 900 }
const TRY = '.pd-pdp__ctas a[href^="/try/"]'

const raw = async (path) => {
  const r = await fetch(BASE + path)
  return { status: r.status, html: await r.text() }
}
const BUILT = !(await raw('/')).html.includes('/@vite/client')

const errors = []
const noise = new Set()

/** One browser window and the tools every group uses. */
async function open(group, viewport) {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: [
      /* A camera that is not there, so the viewfinder is tested and not assumed. ⚠️ These two and no more:
         --auto-accept-camera-and-microphone-capture beside them crashes Chrome on launch. */
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : []),
    ],
  })
  const phone = viewport.width < 700
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone })
  const page = await ctx.newPage()
  page.setDefaultTimeout(10000)
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && noise.add(`[${m.type()}] ${m.text().slice(0, 160)}`))
  page.on('pageerror', (e) => errors.push(`${group}: pageerror: ${e.message}`))

  /* Catches the wa.me address instead of opening a window.
     ⚠️ It answers like a real browser: a window, or null for a call passed `noopener`, which is what the standard says.
     An earlier stub always answered null, and so hid that the site told every customer their order was blocked. */
  await page.addInitScript(() => {
    window.__waUrl = null
    const orig = window.open
    window.open = (url, target, features, ...rest) => {
      if (typeof url === 'string' && url.includes('wa.me')) {
        window.__waUrl = url
        if (typeof features === 'string' && /\bnoopener\b/.test(features)) return null
        return { opener: null, closed: false, close() {}, focus() {} }
      }
      return orig.call(window, url, target, features, ...rest)
    }
    // what navigator.share was handed. canShare() says yes to files only, so it is the picture that is shared and tested.
    window.__shared = null
    navigator.canShare = (d) => Array.isArray(d?.files) && d.files.length > 0
    navigator.share = async (d) => {
      const f = d.files[0]
      window.__shared = { name: f.name, type: f.type, size: f.size, text: d.text }
    }
  })

  /* A built page is there before its script is, and nothing on it but the links works until React has drawn it again. So
     every visit waits for that: an element of React's own carries its mark. */
  const visit = page.goto.bind(page)
  page.goto = async (url, o) => {
    const r = await visit(url, o)
    await page.waitForFunction(() => [...document.querySelectorAll('#root > *')].some((e) => Object.keys(e).some((k) => k.startsWith('__reactFiber'))))
    return r
  }

  const shot = (name, opts = {}) => page.screenshot({ path: `${OUT}/${name}.png`, ...opts })
  const step = async (label, fn) => {
    const from = Date.now()
    try {
      await fn()
      console.log(`OK    ${group.padEnd(6)} ${label}  ${((Date.now() - from) / 1000).toFixed(1)}s`)
    } catch (e) {
      const why = e.message.split('\n')[0]
      console.log(`FAIL  ${group.padEnd(6)} ${label}: ${why}`)
      errors.push(`${group}: ${label}: ${why}`)
      await shot(`FAIL-${group}-${label.replace(/\W+/g, '_').slice(0, 60)}`).catch(() => {})
    }
  }
  /** Fails if the page is wider than the screen: on a phone that is a page that slides about under the thumb. */
  const fits = async (path) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (over > 0) throw new Error(`${path} is ${over}px wider than a ${page.viewportSize().width}px screen`)
  }
  return { browser, page, shot, step, fits }
}

/** How different two screenshots are, 0 to 255. */
async function apart(a, b) {
  const small = (x) => sharp(x).resize(96, 96, { fit: 'fill' }).greyscale().raw().toBuffer()
  const [p, q] = await Promise.all([small(a), small(b)])
  return p.reduce((n, v, i) => n + Math.abs(v - q[i]), 0) / p.length
}

const groups = {}

/* ── the pages, on a computer ──────────────────────────────────────────────── */
groups.pages = async () => {
  const { browser, page, shot, step } = await open('pages', DESK)

  if (BUILT) {
    await step('every page arrives with its own words, title and picture', async () => {
      const seen = new Map()
      for (const path of ['/', ...FIVE.map((f) => `/${f}`), '/shop', '/visit', '/faq', '/policies', '/product/burma-teak-door', '/product/burmese-teak']) {
        const { status, html } = await raw(path)
        if (status !== 200) throw new Error(`${path} answered ${status}`)
        const title = html.match(/<title>([^<]*)/)?.[1]
        if (!title || seen.has(title)) throw new Error(`${path} has the title of ${seen.get(title) ?? 'nothing'}: ${title}`)
        seen.set(title, path)
        if (!/<h1/.test(html)) throw new Error(`${path} arrives without a heading`)
        if (!/<link rel="stylesheet"/.test(html)) throw new Error(`${path} arrives without its styles`)
        // WhatsApp, Facebook and the rest drop a relative picture
        if (!/og:image" content="https:\/\//.test(html)) throw new Error(`${path} has no whole address for its picture`)
        if (!html.includes(`<link rel="canonical" href="https://www.patidartimbers.com${path}"`)) throw new Error(`${path}: wrong canonical`)
      }
    })
    await step('an address that is nothing answers 404; one made since the build does not', async () => {
      const no = await raw('/nope')
      if (no.status !== 404) throw new Error(`/nope answered ${no.status}`)
      for (const path of ['/product/added-this-morning', '/checkout', '/order-confirmed', '/try/burma-teak-door', '/admin', '/admin/pricing', '/door/burma-teak-door']) {
        const { status, html } = await raw(path)
        if (status !== 200) throw new Error(`${path} answered ${status}`)
        if (!/name="robots" content="noindex"/.test(html)) throw new Error(`${path} should not be indexed`)
        if (/<h1/.test(html.replace(/<noscript>[^]*?<\/noscript>/, ''))) throw new Error(`${path} arrives wearing another page`)
      }
    })
  }

  await step('home: one door, then five doorways, each a way in', async () => {
    await page.goto(BASE + '/')
    await page.waitForSelector('.pd-hero h1')
    await page.waitForFunction(() => document.querySelector('.pd-hero canvas')?.width > 300, null, { timeout: 15000 })
    await page.waitForTimeout(1200)
    const first = await page.screenshot({ path: `${OUT}/home.png` })
    const end = await page.evaluate(() => {
      const t = document.querySelector('.pd-hero__track')
      return t.offsetTop + t.offsetHeight - innerHeight
    })
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), end)
    await page.waitForTimeout(1500)
    const last = await page.screenshot({ path: `${OUT}/home-doorways.png` })
    if ((await apart(first, last)) < 6) throw new Error('the opening looks the same at its end as at its start')
    for (const f of FIVE) if (!(await page.locator(`.pd-way[href="/${f}"]`).count())) throw new Error(`no doorway to /${f}`)
    await page.locator('.pd-way[href="/timbers"]').click()
    await page.waitForURL('**/timbers', { timeout: 8000 })
    await page.waitForSelector('.pd-cut h1')
  })

  await step('home: the sections, once each, and none that were taken out', async () => {
    await page.goto(BASE + '/')
    for (const s of ['.pd-make', '.pd-room', '.pd-how', '.pd-come']) {
      const n = await page.locator(s).count()
      if (n !== 1) throw new Error(`${s} is there ${n} times`)
    }
    if (await page.locator('.faq').count()) throw new Error('the questions are back on the home page')
  })

  await step('the five pages: a heading, the goods, the way to the store', async () => {
    for (const f of FIVE) {
      await page.goto(`${BASE}/${f}`)
      await page.waitForSelector('main h1')
      await page.waitForSelector('.pd-visit')
      if (f !== 'nfc' && !(await page.locator('.pd-list .pd-card, .pd-list .pd-row').count())) throw new Error(`/${f} lists nothing`)
    }
    if (await page.locator('.pd-visit a[href*="maps"], .pd-visit a[href*="share.google"]').count() < 1) throw new Error('no directions')
  })

  await step(`the shop lists everything (at least ${LOCAL_COUNT}), and no test rows`, async () => {
    await page.goto(BASE + '/shop')
    await page.waitForSelector('.pd-card')
    const all = await page.locator('.pd-card, .pd-row').count()
    const doors = await page.locator('.pd-card').count()
    if (all < LOCAL_COUNT) throw new Error(`${all} products`)
    if (doors < LOCAL_DOORS) throw new Error(`${doors} doors`)
    const names = await page.locator('.pd-card__name, .pd-row__name').allInnerTexts()
    const bad = names.filter((n) => /^(test|trial|sdf)/i.test(n))
    if (bad.length) throw new Error(`test rows on show: ${bad}`)

    await page.locator('.pd-pick .chip', { hasText: 'Doors' }).click()
    await page.waitForURL('**/shop?world=doors')
    await page.waitForFunction(() => !document.querySelector('.pd-row'), null, { timeout: 3000 })
    const kept = await page.locator('.pd-card').count()
    if (!kept || kept > doors) throw new Error(`the doors filter shows ${kept} of ${doors}`)
    await page.locator('.pd-pick .chip', { hasText: 'Ply' }).click()
    await page.waitForURL('**/shop?world=ply')
    await page.waitForFunction(() => !document.querySelector('.pd-card') && document.querySelector('.pd-row'), null, { timeout: 3000 })
  })
  await shot('shop', { fullPage: true })

  await step('door cards are real photographs, and they load', async () => {
    await page.goto(BASE + '/doors')
    await page.waitForSelector('.pd-card')
    await page.locator('.pd-cards').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => document.querySelector('.pd-card img')?.naturalWidth > 0, null, { timeout: 8000 })
    const n = await page.locator('.pd-card img[src*="/images/doors/"], .pd-card img[src*="supabase.co"]').count()
    if (n < 10) throw new Error(`${n} photographs`)
  })

  await step('a material has a page, asks for a rate, and has no cart', async () => {
    await page.goto(BASE + '/product/burmese-teak')
    await page.waitForSelector('.pd-pdp--stuff')
    if (!(await page.locator(`.pd-pdp a[href*="wa.me/${WA_NUMBER}"]`).count())) throw new Error('no way to ask for a rate')
    if (await page.getByRole('button', { name: /Add to cart/ }).count()) throw new Error('timber went on sale')
    if (await page.locator('.pd-dim').count()) throw new Error('timber offers a door size')
  })

  await step('visit: the address, the hours, the way there', async () => {
    await page.goto(BASE + '/visit')
    const text = await page.locator('main').innerText()
    for (const s of ['Nagasandra', 'IKEA', '560073']) if (!text.includes(s)) throw new Error(`${s} is not on the visit page`)
    if (!(await page.locator('main a[href^="tel:"]').count())) throw new Error('no phone number to tap')
  })

  await step('questions open, policies are there, an unknown address says so', async () => {
    await page.goto(BASE + '/faq')
    await page.locator('.faq summary').first().click()
    if (!(await page.locator('.faq[open] p').first().isVisible())) throw new Error('the answer did not open')
    await page.goto(BASE + '/policies')
    if ((await page.locator('.policies section').count()) < 5) throw new Error('policies are missing')
    await page.goto(BASE + '/nope')
    await page.waitForSelector('.pd-missing')
    await page.goto(BASE + '/product/never-was')
    await page.waitForSelector('.pd-missing', { timeout: 12000 })
  })

  await step('/admin asks for a sign-in and never wears the site', async () => {
    await page.goto(BASE + '/admin')
    // without a local .env it says that it is not set up; both are closed doors, and a dashboard here would not be
    await page.waitForSelector('.ax-login__box, .ax-pad', { timeout: 10000 })
    if (await page.locator('.ax').count()) throw new Error('the dashboard opened without a session')
    if (await page.locator('.pd-head, .pd-end').count()) throw new Error("the site's header is on the admin")
    if (!(await page.locator('.ax-login__box').count())) console.log('      (no VITE_SUPABASE_* here: /admin said it is not set up)')
  })

  await step('an old /door/ link still finds its door', async () => {
    await page.goto(BASE + '/door/burma-teak-door')
    await page.waitForURL('**/product/burma-teak-door')
    await page.waitForSelector('.pd-pdp')
  })
  await browser.close()
}

/* ── a door, the cart, the order ───────────────────────────────────────────── */
groups.order = async () => {
  const { browser, page, shot, step } = await open('order', DESK)
  const price = () => page.locator('.pd-price__n').innerText()
  const setDim = async (which, inches) => {
    await page.locator('.pd-dim input').nth(which === 'height' ? 0 : 1).fill(String(inches))
    return price()
  }
  const choose = (label) => page.locator('.pd-choice label', { hasText: label }).click()
  const rupees = (s) => Number(s.replace(/[^\d]/g, ''))
  const count = () => page.locator('.pd-cta__n').innerText()

  await step('a door is priced to its size', async () => {
    await page.goto(BASE + '/product/burma-teak-door')
    await page.waitForSelector('.pd-price__n')
    const p1 = await price()
    if (!p1.includes('68,000')) throw new Error(`8′ × 3′, plain, 30 mm is the headline price, not ${p1}`)
    const p2 = await setDim('height', 78)
    if (p2 === p1) throw new Error('the height did not change the price')
    const p3 = await setDim('width', 30)
    if (p3 === p2) throw new Error('the width did not change the price')
    // a leaf is cut from a stock board: the price holds inside one board and steps up at the next
    const same = await setDim('height', 77.75)
    if (same !== p3) throw new Error(`the price moved inside one board: ${p3} to ${same}`)
    const next = await setDim('height', 79)
    if (next === same) throw new Error('the price did not step up to the next board')

    if (!(await page.getByRole('radio', { name: /28 mm/ }).count())) throw new Error('the choices are not radio buttons')
    await choose('28 mm')
    const thin = await price()
    if (thin === next) throw new Error('the thickness did not change the price')
    await choose('3-side frame')
    await page.waitForSelector('.pd-choice legend:text-is("Frame type")')
    const framed = await price()
    if (framed === thin) throw new Error('the frame did not change the price')

    await page.locator('.pd-break > summary').click()
    const lines = (await page.locator('.pd-break li:not(.pd-break__total) b').allInnerTexts()).map(rupees)
    const total = rupees(await page.locator('.pd-break__total b').innerText())
    if (total !== rupees(framed)) throw new Error(`the lines end in ${total}, the headline says ${framed}`)
    if (lines.reduce((a, b) => a + b, 0) !== total) throw new Error(`${lines.join(' + ')} is not ${total}`)
  })

  await step('the size goes to WhatsApp as it stands', async () => {
    const href = await page.locator('.pd-pdp__ctas a[href*="wa.me"]').getAttribute('href')
    const text = decodeURIComponent(href)
    for (const s of [WA_NUMBER, 'Burma Teak Door', '79″ × 30″', '28 mm']) if (!text.includes(s)) throw new Error(`the message lacks ${s}`)
  })
  await shot('door')

  await step('add to cart: a word about it, and a count', async () => {
    await choose('Leaf only')
    await choose('30 mm')
    await page.locator('.pd-common button', { hasText: 'Main door' }).click()
    const p = await price()
    if (!p.includes('68,000')) throw new Error(`back at 8′ × 3′ it is ${p}`)
    await page.getByRole('button', { name: /Add to cart/ }).click()
    await page.waitForSelector('.toast')
    if ((await count()) !== '1') throw new Error(`the count is ${await count()}`)
    await page.reload()
    await page.waitForSelector('.pd-cta__n')
    if ((await count()) !== '1') throw new Error('the cart did not survive a reload')
  })

  await step('a second door, and the cart', async () => {
    await page.goto(BASE + '/product/membrane-door')
    await page.getByRole('button', { name: /Add to cart/ }).click()
    await page.waitForSelector('.toast')
    // the header has stepped aside by now, so the button that was pressed becomes the way to the cart
    await page.getByRole('button', { name: 'See your cart' }).click()
    await page.waitForSelector('.drawer__line')
    const n = await page.locator('.drawer__line').count()
    if (n !== 2) throw new Error(`${n} lines`)
    await page.locator('.drawer .qty button').nth(1).click()
    await page.waitForFunction(() => document.querySelector('.pd-cta__n')?.textContent === '3', null, { timeout: 3000 })
    await shot('cart')
    await page.getByRole('button', { name: 'Proceed to checkout' }).click()
    await page.waitForURL('**/checkout')
    await page.waitForSelector('.checkout__form')
  })

  await step('checkout says what is missing', async () => {
    await page.getByRole('button', { name: /Open WhatsApp with my order/ }).click()
    await page.waitForSelector('.field__err')
    const n = await page.locator('.field__err').count()
    if (n < 4) throw new Error(`${n} fields said so`)
  })
  await shot('checkout', { fullPage: true })

  await step('the order goes to WhatsApp, whole, and the page after says so', async () => {
    await page.fill('#f-name', 'Asha Rao')
    await page.fill('#f-phone', '98765 43210')
    await page.fill('#f-address', '12, Timber Lane, near the market')
    await page.fill('#f-city', 'Bengaluru')
    await page.fill('#f-pincode', '560001')
    await page.selectOption('#f-slot', { index: 1 })
    await page.fill('#f-notes', 'Opening is 84.5 inches')
    await page.getByRole('button', { name: /Open WhatsApp with my order/ }).click()
    await page.waitForURL('**/order-confirmed')
    const wa = await page.evaluate(() => window.__waUrl)
    if (!wa) throw new Error('WhatsApp was not opened')
    const text = decodeURIComponent(wa)
    // the workshop cuts from this message: it needs the size and the make-up, not only the name
    for (const s of [`wa.me/${WA_NUMBER}`, 'NEW ORDER — PD-', 'Burma Teak Door', 'Membrane Doors', '96″ × 36″', '30 mm', 'Asha Rao', '560001', 'Preferred visit'])
      if (!text.includes(s)) throw new Error(`the order lacks ${s}`)
    const id = text.match(/PD-[A-Z0-9]+/)?.[0]
    const sub = await page.locator('.confirmed__sub').innerText()
    // an order that did reach WhatsApp was once reported as blocked, to every customer
    if (/blocked/i.test(sub) || (await page.locator('.confirmed__open').count())) throw new Error(`it says WhatsApp was blocked: ${sub}`)
    if (!id || !sub.includes(id)) throw new Error(`the order number is not shown: ${sub}`)
    if (await page.locator('.pd-cta__n').count()) throw new Error('the cart was not emptied')
  })
  await shot('order-confirmed', { fullPage: true })
  await browser.close()
}

/* ── on a phone ────────────────────────────────────────────────────────────── */
groups.phone = async () => {
  const { browser, page, shot, step, fits } = await open('phone', PHONE)

  await step('home: the still picture first, then the door itself, and the five by name', async () => {
    await page.goto(BASE + '/')
    await page.waitForSelector('.pd-hero__still img')
    await page.waitForFunction(() => document.querySelector('.pd-hero canvas')?.width > 300, null, { timeout: 15000 })
    for (const f of FIVE) if (!(await page.locator(`.pd-cats a[href="/${f}"]`).count())) throw new Error(`/${f} is not in the list`)
    await page.waitForTimeout(800)
    await shot('phone-home')
  })

  await step('the menu opens, holds the page still, and goes places', async () => {
    await page.locator('.pd-menu-btn').tap()
    await page.waitForSelector('.pd-menu__what', { state: 'visible' })
    await page.waitForTimeout(350)
    await shot('phone-menu')
    await page.locator('.pd-menu__what a', { hasText: 'Ply' }).tap()
    await page.waitForURL('**/ply')
    await page.waitForSelector('.pd-plyhero h1')
    if (await page.locator('.pd-menu__what').isVisible()) throw new Error('the menu stayed open')
    const locked = await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)
    if (locked === 'hidden') throw new Error('the page cannot be scrolled after the menu')
  })

  await step('no page is wider than a phone, and every control fits a thumb', async () => {
    const small = []
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 640 })
      for (const path of ['/', ...FIVE.map((f) => `/${f}`), '/shop', '/visit', '/faq', '/product/architect-teak-door', '/checkout']) {
        await page.goto(BASE + path)
        await page.waitForSelector('h1')
        await page.waitForTimeout(150)
        await fits(path)
        // a link inside a sentence is left out: it has the line's own height
        const found = await page.evaluate(() =>
          [...document.querySelectorAll('button, .pd-btn, .pd-cta, .chip, summary, select, input:not([type=radio]):not([type=file]), .pd-choice label')]
            .filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5)
            .map((e) => `${e.tagName.toLowerCase()}.${e.className} "${(e.textContent || e.ariaLabel || '').trim().slice(0, 24)}" ${Math.round(e.getBoundingClientRect().height)}px`),
        )
        small.push(...found.map((f) => `${path} ${f}`))
      }
    }
    if (small.length) throw new Error(`too small for a thumb: ${[...new Set(small)].join('; ')}`)
    await page.setViewportSize(PHONE)
  })

  await step('a door: the photograph has the first screen, and the size works with a thumb', async () => {
    await page.goto(BASE + '/product/architect-teak-door')
    await page.waitForSelector('.pd-shots__strip img')
    const pic = await page.locator('.pd-shots__strip').boundingBox()
    if (pic.width < 385 || pic.height < PHONE.height * 0.6) throw new Error(`the photograph is ${Math.round(pic.width)} × ${Math.round(pic.height)}`)
    const before = await page.locator('.pd-price__n').innerText()
    await page.locator('.pd-dim input').first().fill('78')
    if ((await page.locator('.pd-price__n').innerText()) === before) throw new Error('the slider did not change the price')
    await shot('phone-door')
  })

  await step('a name on the door', async () => {
    await page.locator('.pd-plate-hold').scrollIntoViewIfNeeded()
    await page.waitForSelector('.pd-plate__pic canvas', { timeout: 10000 })
    await page.waitForTimeout(500)
    const pic = page.locator('.pd-plate__pic')
    const blank = await pic.screenshot()
    await page.locator('.pd-field input').fill('The Raghunathans')
    await page.waitForTimeout(700)
    if ((await apart(blank, await pic.screenshot())) < 0.05) throw new Error('the name did not reach the plate')
    await shot('phone-plate')
  })

  if (BUILT) {
    await step('with no script at all: the words, the price and the way to the store', async () => {
      const bare = await browser.newContext({ viewport: PHONE, javaScriptEnabled: false })
      const p = await bare.newPage()
      await p.goto(BASE + '/product/burma-teak-door')
      if (!(await p.locator('h1').innerText()).includes('Burma Teak')) throw new Error('no name')
      if (!(await p.locator('.pd-price__n').isVisible())) throw new Error('no price')
      await p.goto(BASE + '/')
      if (!(await p.locator('.pd-hero__still img').isVisible())) throw new Error('no door on the home page')
      if (!(await p.locator('.pd-come a[href^="tel:"]').first().isVisible())) throw new Error('no phone number')
      await bare.close()
    })
  }
  await browser.close()
}

/* ── try at home ───────────────────────────────────────────────────────────── */
groups.try = async () => {
  const { browser, page, shot, step } = await open('try', PHONE)

  /* ── TRY AT HOME (/try/:id) ────────────────────────────── */
  /* At 390×844: this feature is phone-first and the handles have a 44px floor to clear.

     The doorway photo is synthesised rather than committed: sharp is already a
     devDependency, and a fixture with known geometry lets the guess be asserted
     numerically instead of eyeballed. */
  const doorwayJpeg = await (async () => {
    const sharp = (await import('sharp')).default
    return sharp(
      Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900">
        <rect width="1200" height="900" fill="#d8d2c6"/>
        <rect y="760" width="1200" height="140" fill="#8d7c63"/>
        <polygon points="470,150 745,168 738,792 478,775" fill="#5a4632"/>
        <polygon points="486,170 729,186 723,772 493,757" fill="#4a3828"/>
      </svg>`),
    )
      .jpeg({ quality: 88 })
      .toBuffer()
  })()

  const placeDoor = async () => {
    await page.goto(`${BASE}/try/membrane-door?h=84&w=33`)
    await page.waitForSelector('.try__pickrow')
    await page.setInputFiles('.try__file', {
      name: 'doorway.jpg',
      mimeType: 'image/jpeg',
      buffer: doorwayJpeg,
    })
    await page.waitForSelector('.tryd', { timeout: 10000 })
  }

  await step('try-at-home is offered on doors and refused on materials', async () => {
    // The scope rule, asserted rather than trusted: every door, nothing but
    // doors. WPC doors are doors; timber and ply are not. See tryState().
    await page.goto(`${BASE}/product/membrane-door`)
    const href = await page.locator(TRY).getAttribute('href')
    if (!href?.startsWith('/try/membrane-door?h=')) throw new Error(`bad try href: ${href}`)

    await page.goto(`${BASE}/product/burmese-teak`)
    await page.waitForSelector('.pd-pdp__ctas, .pd-pdp--stuff')
    if (await page.locator(TRY).count()) throw new Error('timber must not offer the doorway view')

    await page.goto(`${BASE}/try/burmese-teak`)
    const note = await page.locator('.try__note').innerText()
    if (!/is for doors/i.test(note)) throw new Error(`timber got the wrong refusal: ${note}`)

    /* A WPC door is a door — WPC is what the leaf is made of, not a different
       kind of product. It used to reach the *temporary* refusal here because no
       photograph had a leaf cut-out; every catalogue door has one since
       2026-08-20 (`npm run leaves:build`), so it must now place, not refuse. */
    await page.goto(`${BASE}/product/wpc-cnc-door`)
    await page.waitForSelector('.pd-pdp__ctas')
    if (!(await page.locator(TRY).count())) throw new Error('a WPC door was denied the doorway view')
    await page.goto(`${BASE}/try/wpc-cnc-door`)
    await page.waitForSelector('.try__pickrow')
    if (await page.locator('.try__note').count()) throw new Error('a WPC door was refused the doorway view')

    /* And a sheet of WPC board is not a door, which is the other half of the
       rule — same world, opposite answer. */
    await page.goto(`${BASE}/try/wpc-sheets`)
    const sheet = await page.locator('.try__note').innerText()
    if (!/is for doors/i.test(sheet)) throw new Error(`WPC board got the wrong refusal: ${sheet}`)
  })

  await step('a door from every range offers the doorway view, but for a ragged cut-out', async () => {
    /* The regression this exists for: until 2026-08-20 "see it in your doorway" worked for the drawn doors and for none of
       the real ones. One door per range, because a single passing door is exactly what hid that. */
    for (const id of ['burma-teak-door', 'honne-ab-door', 'primer-door', 'korean-membrane-door']) {
      await page.goto(`${BASE}/product/${id}`)
      await page.waitForSelector('.pd-pdp__ctas')
      if (!(await page.locator(TRY).count())) throw new Error(`${id} does not offer the doorway view`)
    }
    // its picture has a strip of the next door in it, and that would stand in the customer's own hallway: cleanLeaf()
    await page.goto(`${BASE}/product/veneer-cng-door`)
    await page.waitForSelector('.pd-pdp__ctas')
    if (await page.locator(TRY).count()) throw new Error('a ragged cut-out is offered for a doorway')
  })

  await step('handheld AR stays invisible where WebXR is not backed by ARCore', async () => {
    /* Headless Chrome exposes no navigator.xr, which is the same answer every
       iPhone gives — so this is the majority case, not an edge one. The rule it
       protects: AR appears where it works and is *absent* everywhere else, with
       the photo flow left whole rather than turned into its fallback. A disabled
       button or an "unsupported" notice would both fail this.

       ⚠️ Asserting the chunk too, not just the button. ArPlacement mounts as soon
       as support resolves — that is what preserves the tap's activation for
       requestSession — so a regression in the gate would be invisible in the UI
       while still shipping a WebGL renderer to every iPhone on the route. */
    await page.goto(`${BASE}/try/membrane-door`)
    await page.waitForSelector('.try__pickrow')
    await page.waitForTimeout(600)
    if (await page.locator('.arx__open').count()) throw new Error('AR was offered on a device without WebXR')
    if (await page.locator('.arx__overlay').count()) throw new Error('the AR overlay root mounted without WebXR')
    const fetched = await page.evaluate(() =>
      performance.getEntriesByType('resource').some((r) => /ArPlacement-.*\.js$/.test(r.name)),
    )
    if (fetched) throw new Error('the AR chunk was fetched on a device that cannot use it')

    // The photo flow is the feature, not a fallback — it must be untouched.
    const buttons = await page.locator('.try__pickrow button').count()
    if (buttons !== 2) throw new Error(`expected both photo buttons, found ${buttons}`)
  })

  await step('the live viewfinder opens, frames and hands over a real photo', async () => {
    /* Runs against Chrome's fake capture device. The point of the viewfinder is
       the guides — how square-on the shot is decides whether the size read off
       the outline is good to 1% or 6% — so the guides are asserted alongside the
       capture itself. */
    await page.goto(`${BASE}/try/membrane-door?h=84&w=33`)
    await page.locator('.try__shoot').click()
    await page.waitForSelector('.cam__feed', { timeout: 10000 })

    if ((await page.locator('.cam__upright').count()) !== 2) throw new Error('the framing uprights are missing')
    if (!(await page.locator('.cam__floor').count())) throw new Error('the floor guide is missing')

    /* The shutter stays disabled until a frame actually exists — tapping it on a
       stream that has not started would capture a 0×0 canvas. */
    const shutter = page.locator('.cam__shutter')
    await page.waitForFunction(() => !document.querySelector('.cam__shutter')?.disabled, null, { timeout: 15000 })
    const sb = await shutter.boundingBox()
    if (!sb || sb.height < 44 || sb.width < 44) throw new Error(`shutter is only ${sb?.width}×${sb?.height}`)

    await shutter.click()

    // The viewfinder closes onto the place step, with the outline already up.
    await page.waitForSelector('.tryq__handle--corner', { timeout: 15000 })
    if (await page.locator('.cam').count()) throw new Error('the viewfinder stayed open after the shot')

    const dims = await page.locator('.try__photo').evaluate((el) => ({
      w: el.naturalWidth,
      h: el.naturalHeight,
    }))
    if (!dims.w || !dims.h) throw new Error('the captured frame has no pixels')
    if (dims.w > 1600 || dims.h > 1600) throw new Error(`the capture skipped the 1600px cap (${dims.w}×${dims.h})`)
  })

  await step('the camera never replaces the photo-library route', async () => {
    /* Half of all visitors are trying a door they photographed yesterday, and the
       counter staff work from photos customers sent on WhatsApp. Whatever the
       camera does, that button and its input have to survive. */
    await page.goto(`${BASE}/try/membrane-door`)
    await page.waitForSelector('.try__pickrow')
    if (!(await page.locator('.try__pickrow input.try__file').count()))
      throw new Error('the photo-library input is gone')
  })

  await step('a bare /try link falls back to the standard door size', async () => {
    /* No query at all is what a pasted or shared link looks like. `Number(null)`
       is 0 and `Number.isFinite(0)` is true, so this once produced a 0×0 door
       clamped to the smallest size we sell, and the shared picture went out
       stamped 5′ × 1′8″. */
    await page.goto(`${BASE}/try/membrane-door`)
    const name = await page.locator('.try__name').innerText()
    if (!/8′\s*×\s*3′/.test(name)) throw new Error(`expected the 8′ × 3′ default, got: ${name}`)
  })

  await step('a photo places the door and the warp is a real matrix3d', async () => {
    await placeDoor()
    const inline = await page.locator('.tryd').evaluate((el) => el.style.transform)
    if (!inline.startsWith('matrix3d(')) throw new Error(`not a 3D warp: ${inline}`)
    // CSS <number> has no exponential notation; an "1e-7" in the w row would
    // invalidate the whole matrix3d and silently drop the transform.
    if (/e[+-]/i.test(inline)) throw new Error(`exponential notation in matrix3d: ${inline}`)
    if (!(await page.locator('.try__privacy, .tryq__handle').first().count()))
      throw new Error('placement UI missing')
  })

  await step('the opening guess lands on the door, not the middle of the frame', async () => {
    const pts = await page.locator('.tryq__outline polygon').getAttribute('points')
    const xs = pts.split(' ').map((p) => Number(p.split(',')[0]))
    const frame = await page.locator('.try__frame').boundingBox()
    const spread = (Math.max(...xs) - Math.min(...xs)) / frame.width
    // The fixture's door spans ~23% of the width.
    if (spread < 0.12 || spread > 0.45) throw new Error(`guess span implausible: ${Math.round(spread * 100)}%`)
  })

  await step('every outline handle is thumb-sized', async () => {
    const handles = page.locator('.tryq__handle')
    const n = await handles.count()
    if (n !== 8) throw new Error(`expected 4 corners + 4 edges, got ${n}`)
    for (let i = 0; i < n; i++) {
      const b = await handles.nth(i).boundingBox()
      if (!b || b.height < 44 || b.width < 44) throw new Error(`handle ${i} is ${b?.width}×${b?.height}`)
    }
  })
  await shot('try-placed')

  await step('dragging a corner keystones the door', async () => {
    const before = await page.locator('.tryd').evaluate((el) => getComputedStyle(el).transform)
    const b = await page.locator('.tryq__handle--corner').first().boundingBox()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2 - 40, b.y + b.height / 2 - 30, { steps: 8 })
    await page.mouse.up()
    const after = await page.locator('.tryd').evaluate((el) => getComputedStyle(el).transform)
    if (before === after) throw new Error('the door did not follow the handle')
    // A dragged corner makes a genuine trapezoid, which no affine map can carry,
    // so the computed transform must now be a real matrix3d rather than a
    // normalised matrix().
    if (!after.startsWith('matrix3d(')) throw new Error(`perspective was lost: ${after}`)
  })

  await step('a self-crossing drag is refused, not blanked', async () => {
    // A folded quad puts w <= 0 on a vertex and Chrome makes the element vanish
    // outright, so the editor has to reject the move and keep the last good one.
    const frame = await page.locator('.try__frame').boundingBox()
    const b = await page.locator('.tryq__handle--corner').first().boundingBox()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(frame.x + frame.width - 4, frame.y + frame.height - 4, { steps: 12 })
    await page.mouse.up()
    const tf = await page.locator('.tryd').evaluate((el) => el.style.transform)
    if (!tf.startsWith('matrix3d(')) throw new Error(`transform went invalid: ${tf}`)
    const box = await page.locator('.tryd').boundingBox()
    if (!box || box.width < 10) throw new Error('the door blanked on a folded quad')
  })

  await step('the composed picture carries the brand strip', async () => {
    await placeDoor()
    await page.locator('.try__done').click()
    await page.waitForSelector('.try__out', { timeout: 25000 })
    const dims = await page.locator('.try__out').evaluate((el) => ({
      w: el.naturalWidth,
      h: el.naturalHeight,
    }))
    if (dims.w !== 1200) throw new Error(`unexpected width ${dims.w}`)
    if (dims.h <= 900) throw new Error(`the footer strip is missing (height ${dims.h})`)
  })
  await shot('try-result')

  await step('the photo yields a size estimate and a price', async () => {
    // The fixture door is 275×640px in a head-on-ish shot, so its true ratio is
    // ~0.43; told it is 84" tall, the width should land near 36".
    const chips = page.locator('.try__chip')
    if ((await chips.count()) !== 4) throw new Error('expected four height chips')
    for (let i = 0; i < 4; i++) {
      const b = await chips.nth(i).boundingBox()
      if (!b || b.height < 44) throw new Error(`height chip ${i} is only ${b?.height}px tall`)
    }
    await chips.nth(2).click() // 7′0″ = 84"
    await page.waitForSelector('.try__est', { timeout: 3000 })
    const est = await page.locator('.try__est').innerText()

    /* Sizes print as feet-inches with vulgar fractions — 2′7½″. This is a
       plausibility band, not an accuracy check: the outline here is the opening
       *guess*, which carries a standard leaf's proportions rather than the
       fixture's. The geometry itself is verified against a synthetic camera in
       `npm run verify:geometry`. */
    const inches = (ft, whole, frac) =>
      Number(ft) * 12 + Number(whole ?? 0) + { '¼': 0.25, '½': 0.5, '¾': 0.75 }[frac ?? ''] || Number(ft) * 12
    const m = est.match(/(\d+)′(?:(\d+)([¼½¾])?″)?\s*×\s*(\d+)′(?:(\d+)([¼½¾])?″)?/)
    if (!m) throw new Error(`unparseable estimate: ${est}`)
    const widthIn = inches(m[4], m[5], m[6])
    if (widthIn < 24 || widthIn > 46) throw new Error(`implausible width ${widthIn}″ from ${est}`)
    if (!/₹/.test(est)) throw new Error(`no price beside the estimate: ${est}`)
    // The number is good to about an inch and the workshop cuts from WhatsApp,
    // so it must never appear without saying it is an estimate.
    if (!/estimated|measure/i.test(est)) throw new Error(`the estimate carries no caveat: ${est}`)
  })

  await step('the estimate reaches WhatsApp with its caveat attached', async () => {
    const href = await page.locator('.try__actions a[href*="wa.me"]').getAttribute('href')
    const text = decodeURIComponent(href.split('text=')[1] ?? '')
    if (!/measures about/i.test(text)) throw new Error(`the size never made it: ${text}`)
    if (!/confirm/i.test(text)) throw new Error(`an unlabelled size reached the workshop message: ${text}`)
  })

  await step('sharing hands WhatsApp a real image file', async () => {
    await page.locator('.try__done').click()
    await page.waitForTimeout(500)
    const shared = await page.evaluate(() => window.__shared)
    if (!shared) throw new Error('navigator.share was never called')
    if (shared.type !== 'image/jpeg') throw new Error(`wrong type: ${shared.type}`)
    if (shared.size < 15000) throw new Error(`the file is too small to be a photo: ${shared.size}`)
    if (!shared.name.endsWith('-in-my-doorway.jpg')) throw new Error(`bad filename: ${shared.name}`)
    if (!/Membrane Doors/.test(shared.text)) throw new Error(`share text lost the design: ${shared.text}`)
  })

  await step('the wa.me fallback carries the design and the size', async () => {
    const href = await page.locator('.try__actions a[href*="wa.me"]').getAttribute('href')
    if (!href.includes(WA_NUMBER)) throw new Error('wrong WhatsApp number')
    const text = decodeURIComponent(href.split('text=')[1] ?? '')
    if (!/Membrane Doors/.test(text)) throw new Error(`thin message: ${text}`)
    // In-app browsers truncate long URLs silently — same ceiling checkout keeps.
    if (href.length > 1900) throw new Error(`over the wa.me ceiling: ${href.length}`)
  })

  await step('leaving the try screen restores the site chrome', async () => {
    await page.locator('.try__back').click()
    await page.waitForSelector('.pd-pdp', { timeout: 5000 })
    const stuck = await page.evaluate(() => document.body.classList.contains('has-fullscreen'))
    if (stuck) throw new Error('has-fullscreen survived the route change — nav stays hidden')
  })

  await browser.close()
}

const run = Object.keys(groups).filter((g) => !ONLY || ONLY.includes(g))
await Promise.all(run.map((g) => groups[g]().catch((e) => errors.push(`${g} stopped: ${e.message.split('\n')[0]}`))))
console.log('\n──── console noise ────')
console.log(noise.size ? [...noise].slice(0, 20).join('\n') : '(none)')
console.log('\n──── result ────')
console.log(errors.length ? `FAILURES:\n${errors.join('\n')}` : `ALL CHECKS PASSED (${run.join(', ')}${BUILT ? '' : '; not the built files'})`)
process.exit(errors.length ? 1 : 0)
