// The first-load screen (#boot-loader, markup and styles in index.html). Jake's mark grows
// and shrinks while the first page, its content and fonts arrive, then fades away.
// Only the first page load uses it: route changes inside the app never bring it back.
const MIN_VISIBLE_MS = 1600 // one slow breath of the mark, so the open feels deliberate
const IMAGE_WAIT_MS = 1200 // a slow photo never holds the page back past this

let done = false

function remove(el) {
  done = true
  el.classList.add('is-done')
  const drop = () => el.remove()
  el.addEventListener('transitionend', (e) => { if (e.target === el && e.propertyName === 'opacity') drop() })
  setTimeout(drop, 2400) // in case transitionend never fires (reduced motion, hidden tab)
}

// The dashboard and its live-preview frame skip the screen entirely.
export function skipBootLoader() {
  const el = document.getElementById('boot-loader')
  if (el && (location.pathname.startsWith('/admin') || window.self !== window.top)) {
    done = true
    el.remove()
  }
}

// Called once the first page has rendered. Waits for the photos in the first screen to
// decode, so the page appears with its pictures rather than filling them in after.
export function dismissBootLoader(root = document.getElementById('main')) {
  const el = document.getElementById('boot-loader')
  if (done || !el) return
  done = true
  const fold = window.innerHeight
  const imgs = root ? [...root.querySelectorAll('img')].filter((img) => {
    const r = img.getBoundingClientRect()
    return r.top < fold && r.bottom > 0 && r.width > 0
  }) : []
  const decoded = Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => null) : null)))
  const capped = Promise.race([decoded, new Promise((r) => setTimeout(r, IMAGE_WAIT_MS))])
  const waitMin = new Promise((r) => setTimeout(r, Math.max(0, MIN_VISIBLE_MS - performance.now())))
  Promise.all([capped, waitMin]).then(() => requestAnimationFrame(() => remove(el)))
}
