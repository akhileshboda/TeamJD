import { useSyncExternalStore } from 'react'

// True at phone widths (the 760px breakpoint home-phone.css uses), live across rotation and
// resize. Home renders a few phone-only elements with it, so desktop and tablet markup is untouched.
const QUERY = '(max-width: 760px)'
const mql = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(QUERY) : null

function subscribe(onChange) {
  if (!mql) return () => {}
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

export function usePhone() {
  return useSyncExternalStore(subscribe, () => (mql ? mql.matches : false), () => false)
}
