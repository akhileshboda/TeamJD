/*
 * clock.js: the page's one clock (vendored from web-kit, see README.md). Every per-frame job
 * registers here. The loop runs only while a job still needs frames, rests when everything has
 * converged, and stops on hidden tabs. Scroll and resize wake it. Lenis, when attached, is driven
 * by the same rAF.
 */
const jobs = new Set()
let raf = 0
let last = 0
let lenis = null

export const clock = { scrollY: 0, vh: 0, vw: 0, maxScroll: 0, now: 0 }

export const damp = (cur, target, k, dt) => cur + (target - cur) * (1 - Math.pow(1 - k, dt / 16.667))

export function every(job) {
  jobs.add(job)
  wake()
  return () => jobs.delete(job)
}

export function wake() {
  if (!raf && !document.hidden) raf = requestAnimationFrame(frame)
}

export function attachLenis(instance) {
  lenis = instance
  lenis.on('scroll', wake)
  addEventListener('wheel', wake, { passive: true })
  addEventListener('touchmove', wake, { passive: true })
  wake()
  return () => {
    removeEventListener('wheel', wake)
    removeEventListener('touchmove', wake)
    if (lenis === instance) lenis = null
    instance.destroy()
  }
}

export function measure() {
  clock.vh = innerHeight
  clock.vw = innerWidth
  clock.maxScroll = Math.max(document.documentElement.scrollHeight - innerHeight, 0)
  clock.scrollY = lenis ? lenis.scroll : scrollY
}

function frame(now) {
  raf = 0
  const dt = Math.min(100, last ? now - last : 16.667)
  last = now
  clock.now = now
  if (lenis) lenis.raf(now)
  clock.scrollY = lenis ? lenis.scroll : scrollY
  let busy = !!(lenis && lenis.isScrolling)
  for (const job of jobs) if (job(dt, now) === true) busy = true
  if (busy) wake()
  else last = 0
}

if (typeof window !== 'undefined') {
  addEventListener('scroll', wake, { passive: true })
  addEventListener('resize', () => { measure(); wake() })
  addEventListener('load', () => { measure(); wake() })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; last = 0 } else wake()
  })
  measure()
}
