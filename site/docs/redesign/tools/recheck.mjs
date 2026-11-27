// Re-measure every tablet and phone QA finding, plus a whole-page text-overlap and overflow sweep.
import { createRequire } from 'node:module'
const require = createRequire(process.env.HOME + '/.cache/web-kit-tools/package.json')
const { chromium } = require('playwright')
const OUT = process.argv[2]
const VPS = [[320, 640, 1], [360, 780, 1], [375, 812, 1], [390, 844, 1], [430, 932, 1], [768, 1024, 1], [820, 1180, 1], [1024, 1366, 1], [1024, 768, 1], [1440, 900, 0]]
const b = await chromium.launch()
for (const [w, h, touch] of VPS) {
  const tag = `${w}x${h}`
  const page = await b.newPage({ viewport: { width: w, height: h }, isMobile: !!touch && w < 761, hasTouch: !!touch })
  await page.goto('http://localhost:3110/', { waitUntil: 'networkidle' })
  await page.waitForFunction(() => !document.getElementById('boot-loader'), null, { timeout: 8000 })
  await page.waitForTimeout(400)
  const r = await page.evaluate(() => {
    const q = (s) => document.querySelector(s)
    const box = (el) => el && el.getBoundingClientRect()
    const out = { overflowX: document.documentElement.scrollWidth - innerWidth }
    // hero fit at rest
    const logo = box(q('.hero-logo')), cta = box(q('.hero-act .hero-cta')), nav = box(q('.nav .nav-inner'))
    out.hero = { logoTop: Math.round(logo?.top), navBottom: Math.round(nav?.bottom), ctaBottom: Math.round(cta?.bottom), vh: innerHeight, fits: logo && cta ? logo.top >= nav.bottom - 1 && cta.bottom <= innerHeight : null }
    // hero caption vs sub (tablet)
    const cap = [...document.querySelectorAll('.hero-caption span')].map(box).filter((x) => x.width)
    const sub = box(q('.hero-sub'))
    out.capClash = cap.some((c) => sub && getComputedStyle(q('.hero-caption')).display !== 'none' && c.right > sub.left && c.left < sub.right && c.bottom > sub.top && c.top < sub.bottom)
    return out
  })
  // results strip
  const strip = await page.evaluate(() => {
    const s = document.querySelector('.home-res-strip'); s.scrollIntoView({ block: 'center' })
    return null
  })
  await page.waitForTimeout(900)
  r.strip = await page.evaluate(() => {
    const s = document.querySelector('.home-res-strip'); const head = document.querySelector('.home-res-head h2').getBoundingClientRect()
    const tiles = [...s.querySelectorAll('.home-res-tile')].map((t) => t.getBoundingClientRect())
    const usable = innerWidth - 40
    return { firstLeft: Math.round(tiles[0].left), headLeft: Math.round(head.left), widest: Math.round(Math.max(...tiles.map((t) => t.width))), usable, secondLeft: Math.round(tiles[1].left), peek: tiles[1].left < innerWidth }
  })
  r.misc = await page.evaluate(() => {
    const q = (s) => document.querySelector(s)
    const rowH = [...document.querySelectorAll('.home-stage-paths a')].map((a) => Math.round(a.getBoundingClientRect().height))
    const more = [...document.querySelectorAll('.home-jake-meta .jd-link')].map((a) => Math.round(a.getBoundingClientRect().width))
    const svcInline = getComputedStyle(q('.home-svc-inline')).display
    const svcPanel = getComputedStyle(q('.home-svc-panel')).display
    const svcRowH = [...document.querySelectorAll('.home-svc-row > a:first-child')].map((a) => Math.round(a.getBoundingClientRect().height))
    const jakeCols = Math.round(q('.home-jake-cols').getBoundingClientRect().width)
    const howCols = getComputedStyle(q('.home-how')).gridTemplateColumns
    const foot = [...document.querySelectorAll('.home-fin-col')].map((c) => Math.round(c.getBoundingClientRect().top))
    const navLogo = Math.round(q('.nav-logo')?.getBoundingClientRect().left)
    const finFit = (() => { const f = q('.home-fin-action .fit').getBoundingClientRect(), w = q('.home-fin-action .w').getBoundingClientRect(); return f.top > w.bottom - 4 ? 'own line' : 'same line' })()
    const hy = [...document.querySelectorAll('.home-how-flow h3, .home-fin-line')].map((e) => e.textContent).filter((t) => t.includes('15'))
    // jake collage holes on phones: tiles' columns per row
    const tiles = [...document.querySelectorAll('.home-jake-tile')].map((t) => { const r = t.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top + scrollY), w: Math.round(r.width) } })
    return { rowH, more, svcInline, svcPanel, svcRowH, jakeCols, howCols, footRows: new Set(foot).size, navLogo, finFit, hy: hy.map((t) => t.includes('‑')), tiles }
  })
  // text overlap sweep through the whole page
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  const clashes = []
  for (let y = 0; y <= H; y += Math.round(H / 50)) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(90)
    const c = await page.evaluate(() => {
      const vis = (el) => { if (el.closest("details:not([open])") && !el.closest("summary")) return 0; let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity } return o }
      const els = [...document.querySelectorAll('.jd-home h1,.jd-home h2,.jd-home h3,.jd-home p,.jd-home li > a,.jd-home figcaption,.jd-home .hero-word,.jd-home .hero-line,.jd-home .hero-caption span,.jd-home b')]
        .map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ el, r }) => r.width && r.height && r.bottom > 0 && r.top < innerHeight && vis(el) > 0.1)
      const hits = []
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
        const a = els[i], c = els[j]; if (a.el.contains(c.el) || c.el.contains(a.el)) continue
        const ox = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), oy = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top)
        if (ox > 4 && oy > 4) hits.push(`${a.el.className || a.el.tagName}|${c.el.className || c.el.tagName}`)
      }
      return hits
    })
    if (c.length) clashes.push(`${y}:${c.slice(0, 2).join(',')}`)
  }
  r.clashes = clashes.slice(0, 4)
  console.log(tag, JSON.stringify(r))
  // shots of the reworked sections
  for (const [sel, name, dy] of [['.hero-act', 'hero', 0], ['.home-res', 'res', 60], ['.home-svc', 'svc', 80], ['.home-how', 'how', 200], ['.home-stage-copy', 'stage', 0], ['.home-jake-collage', 'jake', 0], ['.home-fin-foot', 'foot', -200]]) {
    await page.evaluate(({ s, d }) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY + d), { s: sel, d: dy }); await page.waitForTimeout(700)
    await page.screenshot({ path: `${OUT}/${tag}-${name}.png` })
  }
  await page.close()
}
await b.close()
