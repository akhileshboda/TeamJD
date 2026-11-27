/*
 * page.js: the website around the hero (vendored from web-kit, see README.md). Each function
 * takes the page root and returns a dispose().
 */

// [data-reveal]: children arrive in sequence once; then the stagger delays retire
export function reveals(root) {
  const timers = []
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      e.target.classList.add('in')
      timers.push(setTimeout(() => e.target.classList.add('settled'), 1400))
      io.unobserve(e.target)
    }
  }, { rootMargin: '0px 0px -12% 0px' })
  root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))
  return () => { io.disconnect(); timers.forEach(clearTimeout) }
}

// [data-live]: loops run only while on screen (CSS pauses them otherwise)
export function living(root) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('is-visible', e.isIntersecting)
  })
  root.querySelectorAll('[data-live]').forEach((el) => io.observe(el))
  return () => io.disconnect()
}

// [data-tone]: the section at mid-viewport sets the root's tone, so the background eases between
// light and dark. Written on the root, never on <html>, so other routes never inherit it.
export function tones(root) {
  const els = [...root.querySelectorAll('[data-tone]')]
  if (!els.length) return () => {}
  root.dataset.pageTone = els[0].dataset.tone
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) root.dataset.pageTone = e.target.dataset.tone
  }, { rootMargin: '-50% 0px -50% 0px' })
  els.forEach((el) => io.observe(el))
  return () => io.disconnect()
}

// [data-fit]: one line of display type sized to fill its own box exactly
export function fit(root) {
  const els = [...root.querySelectorAll('[data-fit]')]
  if (!els.length) return () => {}
  const measure = () => {
    for (const el of els) {
      el.style.setProperty('--fit', '100px')
      const r = document.createRange()
      r.selectNodeContents(el)
      const w = r.getBoundingClientRect().width
      const avail = el.clientWidth
      if (w > 0 && avail > 0) el.style.setProperty('--fit', `${((100 * avail) / w * 0.995).toFixed(2)}px`)
    }
  }
  measure()
  let alive = true
  document.fonts?.ready.then(() => alive && measure())
  let t = 0
  const onResize = () => { clearTimeout(t); t = setTimeout(measure, 120) }
  addEventListener('resize', onResize)
  return () => { alive = false; clearTimeout(t); removeEventListener('resize', onResize) }
}
