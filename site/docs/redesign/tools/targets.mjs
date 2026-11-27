// Screens of named sections at named sizes. Usage: URL=... node targets.mjs outdir '[[390,844,[[".selector",dyPx]]]]'
import { createRequire } from 'node:module'
const require = createRequire(process.env.HOME + '/.cache/web-kit-tools/package.json')
const { chromium } = require('playwright')
const out = process.argv[2]
const plan = JSON.parse(process.argv[3])
const b = await chromium.launch()
for (const [w, h, shots] of plan) {
  const page = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 761, hasTouch: w < 1100 })
  await page.goto(process.env.URL || 'http://localhost:3110/', { waitUntil: 'networkidle' })
  await page.waitForFunction(() => !document.getElementById('boot-loader'), null, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(500)
  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < total; y += h) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(60) }
  for (const [sel, dy] of shots) {
    await page.evaluate(({ s, d }) => { const el = document.querySelector(s); scrollTo(0, el.getBoundingClientRect().top + scrollY + d) }, { s: sel, d: dy }); await page.waitForTimeout(1100)
    await page.screenshot({ path: `${out}/${w}x${h}-${sel.replace(/[^a-z]/g, '')}${dy}.png` })
  }
  await page.close()
}
await b.close()
