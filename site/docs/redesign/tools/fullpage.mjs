// Full-page captures of one page at several widths, for a <PAGE>-DONE.md, plus a quick sweep for
// sideways overflow and console errors at each width.
// Usage: URL=http://localhost:3110/contact node fullpage.mjs <outdir> [1440,1024,820,390,320]
import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire(process.env.HOME + '/.cache/web-kit-tools/package.json')
const { chromium } = require('playwright')
const [out, list = '1440,1024,820,390,320'] = process.argv.slice(2)
const url = process.env.URL || 'http://localhost:3110/'
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch()
let failed = false
for (const W of list.split(',').map(Number)) {
  const H = W < 761 ? 844 : W < 1100 ? 1180 : 900
  const page = await b.newPage({ viewport: { width: W, height: H }, isMobile: W < 761, hasTouch: W < 1100 })
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => !document.getElementById('boot-loader'), null, { timeout: 15000 }).catch(() => {})
  // walk down so lazy images load and every reveal fires, then back to the top
  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < total; y += Math.round(H * 0.6)) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(120) }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(900)
  const over = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    const wide = [...document.querySelectorAll('main *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.right > vw + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed' })
      .filter((el) => !el.closest('[aria-hidden="true"], .ct-map-grid'))
      .slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${Math.round(el.getBoundingClientRect().right)}`)
    return { scroll: document.documentElement.scrollWidth > vw, wide }
  })
  await page.screenshot({ path: `${out}/full-${W}.png`, fullPage: true })
  console.log(W, 'height', total, 'overflow', over.scroll ? 'YES' : 'no', over.wide.join(' | '), 'errors', errors.length ? errors.join(' / ') : 'none')
  if (over.scroll || errors.length) failed = true
  await page.close()
}
await b.close()
process.exit(failed ? 1 : 0)
