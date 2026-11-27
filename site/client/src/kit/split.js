/*
 * split.js — wraps [data-split] text once, for scroll-scrubbed entrances.
 * Screen readers get the sentence (a visually hidden copy); the visual copy is aria-hidden.
 * Offsets come from a seeded generator, so the "random" scatter is identical on every load.
 *
 *   data-split="words" | "chars"   granularity (scatter needs chars)
 *   data-spread="0.5"              how long the stagger runs, as a share of the beat's --k
 *   data-seed="7"                  change for a different, still repeatable, pattern
 *   data-entrance="blur"           builds a soft and a sharp copy instead of spans
 */
export function rng(seed) {
  let s = seed >>> 0
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

export function splitAll(root = document) {
  root.querySelectorAll('[data-split]').forEach(splitOne)
}

function splitOne(el) {
  if (el.dataset.splitDone) return
  el.dataset.splitDone = '1'
  const text = el.textContent.trim().replace(/\s+/g, ' ')
  const mode = el.dataset.split === 'chars' ? 'chars' : 'words'
  const spread = Number(el.dataset.spread || 0.5)
  const rand = rng(Number(el.dataset.seed || 7))
  const entrance = el.closest('[data-entrance]')?.dataset.entrance || el.dataset.entrance
  const sr = `<span class="sr-only">${escapeHtml(text)}</span>`

  if (entrance === 'blur') {
    el.innerHTML = `${sr}<span aria-hidden="true" style="position:relative;display:block"><span class="v v--soft">${escapeHtml(text)}</span><span class="v v--sharp">${escapeHtml(text)}</span></span>`
    return
  }
  const words = text.split(' ')
  const total = mode === 'chars' ? text.replace(/ /g, '').length : words.length
  let n = 0
  const visual = words.map((w) => {
    if (mode === 'words') {
      const th = (n++ / Math.max(total, 1)) * spread + rand() * 0.04
      return `<span class="w" style="--th:${th.toFixed(3)}">${escapeHtml(w)}</span>`
    }
    const chars = [...w].map((ch) => {
      const th = rand() * spread
      const jx = ((rand() - 0.5) * 80).toFixed(1)
      const jy = ((rand() - 0.5) * 60).toFixed(1)
      const jr = ((rand() - 0.5) * 40).toFixed(1)
      n++
      return `<span class="c" style="--th:${th.toFixed(3)};--jx:${jx}px;--jy:${jy}px;--jr:${jr}deg">${escapeHtml(ch)}</span>`
    }).join('')
    return `<span class="w">${chars}</span>`
  }).join(' ')
  el.innerHTML = `${sr}<span aria-hidden="true">${visual}</span>`
}

const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
