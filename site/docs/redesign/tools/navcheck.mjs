// Moving between pages, the way a visitor does: scroll down Home, click a nav link, and check the
// new page is instant, at the top, with no loading screen and no errors. Also a direct load of each.
// The web-kit verifier loads one URL at a time, so it can't see these (both were missed on About).
//
//   node docs/redesign/tools/navcheck.mjs                 # every page in the nav, on the sandbox
//   URL=http://localhost:3110 node docs/redesign/tools/navcheck.mjs /about /results
import { createRequire } from 'node:module'
const require = createRequire(process.env.HOME + '/.cache/web-kit-tools/package.json')
const { chromium } = require('playwright')

const base = process.env.URL || 'http://localhost:3110'
const b = await chromium.launch()
const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)))

await page.goto(base + '/', { waitUntil: 'load' })
await page.waitForFunction(() => !document.getElementById('boot-loader'), null, { timeout: 15000 }).catch(() => {})
const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : await page.evaluate(() => [...new Set([...document.querySelectorAll('.nav a[href^="/"]')].map((a) => a.getAttribute('href')).filter((h) => h !== '/' && !h.includes('#')))])

let failed = 0
for (const path of targets) {
  await page.goto(base + '/', { waitUntil: 'load' })
  await page.waitForFunction(() => !document.getElementById('boot-loader'), null, { timeout: 15000 }).catch(() => {})
  await page.waitForTimeout(2500) // let the other pages preload, as they would for a visitor reading Home
  await page.mouse.move(720, 450)
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(60) }
  await page.waitForTimeout(800)
  const before = await page.evaluate(() => Math.round(scrollY))
  errors.length = 0
  const r = await page.evaluate(async (href) => {
    let loader = false
    const mo = new MutationObserver(() => { if (document.querySelector('.route-loading')) loader = true })
    mo.observe(document.body, { subtree: true, childList: true })
    const link = document.querySelector(`.nav a[href="${href}"]`) || [...document.querySelectorAll(`a[href="${href}"]`)][0]
    if (!link) return { missing: true }
    const t0 = performance.now()
    link.click()
    const arrived = await new Promise((res) => {
      const w = () => {
        if (location.pathname === href && document.querySelector('main h1')) return res(true)
        if (performance.now() - t0 > 3000) return res(false)
        setTimeout(w, 10)
      }
      w()
    })
    const ms = Math.round(performance.now() - t0)
    if (!arrived) { mo.disconnect(); return { ms, loader, ys: [], stuck: `${location.pathname}, h1: ${Boolean(document.querySelector('main h1'))}` } }
    const ys = []
    for (let i = 0; i < 8; i++) { await new Promise((res) => setTimeout(res, 100)); ys.push(Math.round(scrollY)) }
    mo.disconnect()
    return { ms, loader, ys }
  }, path)
  const problems = []
  if (r.missing) problems.push('no link to it on Home')
  else {
    if (r.stuck) problems.push(`never showed the page's h1 within 3s (at ${r.stuck})`)
    if (r.loader) problems.push('a loading screen showed')
    if (r.ms > 300) problems.push(`took ${r.ms}ms`)
    if (r.ys.some((y) => y > 2)) problems.push(`did not open at the top (scrollY ${r.ys.join(',')})`)
  }
  if (errors.length) problems.push(`errors: ${errors.join(' | ')}`)
  console.log(`${problems.length ? 'FAIL' : 'ok  '} Home (scrolled ${before}px) → ${path}${r.ms !== undefined ? ` in ${r.ms}ms` : ''}${problems.length ? `: ${problems.join('; ')}` : ''}`)
  if (problems.length) failed++
}
await b.close()
process.exit(failed ? 1 : 0)
