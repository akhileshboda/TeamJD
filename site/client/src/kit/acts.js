/*
 * acts.js: the scroll story (vendored from web-kit, see README.md). Every [data-act] under the
 * root is one act: a tall section with a sticky .stage. The act measures its own pin progress,
 * writes it to the stage as --p, and drives its beats.
 *
 *   data-span="3"     act height in viewports (pin travel = span - 1)
 *   data-beat="a b"   an element shown over pin progress a..b; it gets --o (opacity) and --k (entrance)
 *   data-count="from to [at]"  a number that follows the progress
 *
 * Pacing is in scroll distance: beats fade over --ramp-vh and should hold an 80-130vh plateau.
 */
import { clock, every, measure as measureClock, wake } from './clock.js'
import { gates, onGates } from './gates.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
const nums = (s) => String(s || '').trim().split(/\s+/).map(Number)

class Act {
  constructor(el, index, t0) {
    this.el = el
    this.index = index
    this.t0 = t0
    this.kind = el.dataset.stage || 'none'
    this.stageEl = el.querySelector('.stage')
    this.span = Number(el.dataset.span || 3)
    el.style.setProperty('--span', String(this.span))
    this.beats = [...el.querySelectorAll('[data-beat]')].map((node, i) => {
      const [a, b] = nums(node.dataset.beat)
      return { node, i, a: a || 0, b: Number.isFinite(b) ? b : 1.01, o: -1, k: -1, on: false, ramp: node.dataset.ramp ? Number(node.dataset.ramp) : null }
    })
    this.counters = [...el.querySelectorAll('[data-count]')].map((node) => {
      const [from, to, at] = nums(node.dataset.count)
      return { node, from, to, at: at > 0 && at <= 1 ? at : 1, pad: Number(node.dataset.pad || 0), last: null }
    })
    this.pPin = 0
    this.pCss = -1
    el.classList.add('is-still') // a none stage paints its own still; the verifier reads this
  }

  setReduced() {
    for (const bt of this.beats) { bt.o = -1; bt.k = -1 }
    this.pCss = -1
  }

  measure() {
    const r = this.el.getBoundingClientRect()
    this.top = r.top + scrollY
    this.height = r.height
  }

  setCounters(t) {
    for (const c of this.counters) {
      const val = Math.round(c.from + (c.to - c.from) * clamp(t / c.at, 0, 1))
      if (val === c.last) continue
      c.last = val
      c.node.textContent = String(val).padStart(c.pad, '0')
    }
  }

  update(dt, now, rampVh) {
    const { scrollY: y, vh } = clock
    const travel = Math.max(this.height - vh, 1)
    this.pPin = clamp((y - this.top) / travel, 0, 1)
    const near = this.top - vh * 1.5 < y + vh && this.top + this.height + vh * 0.5 > y

    // --p: pin progress for CSS. Reduced motion pins it at 0: the resting frame is the designed still.
    const pCss = gates.reduced ? 0 : Math.round(this.pPin * 1000) / 1000
    if (pCss !== this.pCss) { this.pCss = pCss; this.stageEl.style.setProperty('--p', String(pCss)) }
    this.setCounters(this.pPin)
    if (!near) return false

    let busy = false
    const rampP = (rampVh / 100) * vh / travel
    const loadK = smooth((now - this.t0) / 900)
    if (loadK < 1) busy = true
    for (const bt of this.beats) {
      const span = bt.b - bt.a
      const f = Math.min(rampP, span / 3)
      const fadeIn = bt.a <= 0 ? (this.pPin >= bt.a ? 1 : 0) : smooth((this.pPin - bt.a) / f)
      const fadeOut = bt.b >= 1 ? 1 : 1 - smooth((this.pPin - (bt.b - f)) / f)
      const o = gates.reduced ? 1 : clamp(fadeIn * fadeOut, 0, 1)
      let kk = 1
      if (!gates.reduced) {
        const kr = bt.ramp || Math.min((0.25 * vh) / travel, span * 0.35)
        kk = clamp((this.pPin - bt.a) / Math.max(kr, 1e-4), 0, 1)
        if (bt.a <= 0) kk = Math.max(kk, loadK) // everything on the first screen arrives with the page
      }
      if (Math.abs(o - bt.o) > 0.002 || (o === 0) !== (bt.o === 0) || (o === 1) !== (bt.o === 1)) {
        bt.o = o
        bt.node.style.setProperty('--o', o.toFixed(3))
      }
      if (Math.abs(kk - bt.k) > 0.008 || (kk === 1 && bt.k !== 1)) {
        bt.k = kk
        bt.node.style.setProperty('--k', kk.toFixed(3))
      }
      const on = o > 0.6
      if (on !== bt.on) { bt.on = on; bt.node.classList.toggle('is-on', on) }
    }
    return busy
  }

  report() {
    return {
      index: this.index,
      stage: this.kind,
      live: false,
      still: true,
      failed: false,
      pClip: +this.pPin.toFixed(4),
      pPin: +this.pPin.toFixed(4),
      subject: null,
      info: null,
      beats: this.beats.map((bt) => ({ beat: bt.node.dataset.beat, o: bt.o, k: bt.k })),
    }
  }
}

export function bootActs(root) {
  const t0 = performance.now()
  const acts = [...root.querySelectorAll('[data-act]')].map((el, i) => new Act(el, i, t0))
  let rampVh = 20

  const measureAll = () => {
    rampVh = Number(getComputedStyle(root).getPropertyValue('--ramp-vh')) || 20
    measureClock()
    acts.forEach((a) => a.measure())
    wake()
  }
  addEventListener('resize', measureAll)
  addEventListener('load', measureAll)
  let alive = true
  document.fonts?.ready.then(() => alive && measureAll())
  const ro = new ResizeObserver(measureAll) // content below the act loading late moves nothing above, but height changes re-measure
  ro.observe(root)

  const offGates = onGates(() => { acts.forEach((a) => a.setReduced()); measureAll() })

  // window.__kit is the verifier's window into the page (web-kit scripts/verify.mjs)
  window.__kit = { version: 1, get acts() { return acts.map((a) => a.report()) }, get reduced() { return gates.reduced }, placements: [] }

  const offJob = every((dt, now) => {
    let busy = false
    for (const a of acts) if (a.update(dt, now, rampVh)) busy = true
    return busy
  })

  measureAll()
  return () => {
    alive = false
    offJob()
    offGates()
    ro.disconnect()
    removeEventListener('resize', measureAll)
    removeEventListener('load', measureAll)
    if (window.__kit && window.__kit.acts) delete window.__kit
  }
}
