import { useEffect } from 'react'
import { every } from '../kit/clock.js'

// The shared nav floats over Home's sections. Flip its ink and tint (html.nav-on-light,
// styles/nav-glass.css) from the section directly under the bar, not from mid-viewport, so it is
// never ice over a dark section or dark over a light one. Inside the hero act the light room
// counts as light once the frame has opened (the act's --p, written by the kit).
export function useNavTone(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const html = document.documentElement
    let light = null
    let seen = false
    const off = every(() => {
      const nav = document.querySelector('.nav .nav-inner')
      const y = nav ? nav.getBoundingClientRect().bottom - 8 : 40
      const under = document.elementsFromPoint(innerWidth / 2, y).find((el) => !el.closest('.nav') && root.contains(el))
      let next = false
      if (under) {
        const stage = under.closest('.hero-act .stage')
        const lit = under.closest('[data-light-until]') // an act that starts light and turns dark
        const dark = under.closest('[data-dark-until]') // an act that starts dark and turns light (About)
        if (stage) {
          next = (parseFloat(stage.style.getPropertyValue('--p')) || 0) > 0.66
        } else if (lit) {
          next = (parseFloat(lit.style.getPropertyValue('--p')) || 0) < Number(lit.dataset.lightUntil)
        } else if (dark) {
          next = (parseFloat(dark.style.getPropertyValue('--p')) || 0) >= Number(dark.dataset.darkUntil)
        } else {
          next = under.closest('[data-tone]')?.dataset.tone === 'light'
        }
      }
      if (next !== light) { light = next; html.classList.toggle('nav-on-light', next) }
      // Until the page first shows under the bar (it is hidden while fonts load), keep checking.
      if (under) seen = true
      return !seen
    })
    return () => { off(); html.classList.remove('nav-on-light') }
  }, [rootRef])
}
