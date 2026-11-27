/*
 * boot.js: start the kit on one page root and get back a dispose() for the route change.
 */
import Lenis from 'lenis'
import { gates } from './gates.js'
import { attachLenis, wake } from './clock.js'
import { splitAll } from './split.js'
import { bootActs } from './acts.js'
import { reveals, living, tones, fit } from './page.js'

export function boot(root, { smooth = true } = {}) {
  const offs = []
  // lerp 0.07: heavy and calm (web-kit references/craft/motion.md). Never under reduced motion.
  if (smooth && !gates.reduced) offs.push(attachLenis(new Lenis({ lerp: 0.07 })))
  splitAll(root)
  offs.push(fit(root), tones(root), bootActs(root), reveals(root), living(root))
  wake()
  return () => { for (const off of offs.reverse()) off() }
}
