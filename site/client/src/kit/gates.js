/*
 * gates.js — the visitor's conditions, decided live and written once as classes on <html>.
 * CSS keys off these classes and JS reads `gates`, so the two can never disagree (the
 * classic bug: CSS media queries and a one-shot JS check drift apart on rotate, resize or
 * a reduced-motion flip). Every change re-fires onGates listeners.
 *
 *   is-reduced  prefers-reduced-motion: stills, no heavy media, entrances at their final state
 *   is-coarse   touch-first pointer (44 px targets, no hover-only affordances)
 *   is-portrait portrait viewport (stages pick their 9:16 variant, copy moves to the bands)
 */
const QUERIES = {
  reduced: '(prefers-reduced-motion: reduce)',
  coarse: '(pointer: coarse)',
  portrait: '(orientation: portrait)',
}
export const gates = { reduced: false, coarse: false, portrait: false }
const listeners = new Set()
const mqls = Object.entries(QUERIES).map(([k, q]) => [k, matchMedia(q)]) // keep references alive

function apply() {
  const html = document.documentElement
  const before = JSON.stringify(gates)
  for (const [k, m] of mqls) {
    gates[k] = m.matches
    html.classList.toggle(`is-${k}`, m.matches)
  }
  if (JSON.stringify(gates) !== before) for (const fn of listeners) fn(gates)
}

export function onGates(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

document.documentElement.classList.add('js')
for (const [, m] of mqls) m.addEventListener('change', apply)
apply()
