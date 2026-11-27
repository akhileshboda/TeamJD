// Walk a page one screen at a time at a given size, saving every screen.
// Usage: URL=http://localhost:3110/about node walk.mjs 390 844 outdir   (URL defaults to Home)
import { createRequire } from 'node:module'
const require = createRequire(process.env.HOME + '/.cache/web-kit-tools/package.json')
const { chromium } = require('playwright')
const [w, h, out, from = '0', to = '999'] = process.argv.slice(2)
const W = +w, H = +h
const b = await chromium.launch()
const page = await b.newPage({ viewport: { width: W, height: H }, isMobile: W < 761, hasTouch: W < 1100 })
await page.goto(process.env.URL || 'http://localhost:3110/', { waitUntil: 'networkidle' })
await page.waitForFunction(() => !document.getElementById('boot-loader'), null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(600)
const total = await page.evaluate(() => document.documentElement.scrollHeight)
const heroEnd = await page.evaluate(() => { const a = document.querySelector('.hero-act'); return a ? a.offsetTop + a.offsetHeight - innerHeight : 0 })
// hero: 6 progress points, then the rest of the page a screen at a time (90% steps)
const ys = [0, 0.2, 0.38, 0.5, 0.62, 0.8, 1].map((p) => Math.round(heroEnd * p))
for (let y = heroEnd + Math.round(H * 0.9); y < total - H * 0.2; y += Math.round(H * 0.9)) ys.push(y)
ys.push(total - H)
// load every lazy image first
for (let y = 0; y < total; y += H) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(80) }
let i = 0
for (const y of ys) {
  if (i >= +from && i <= +to) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(900)
    await page.screenshot({ path: `${out}/${String(i).padStart(2, '0')}.png` })
  }
  i++
}
console.log('screens', ys.length, 'height', total)
await b.close()
