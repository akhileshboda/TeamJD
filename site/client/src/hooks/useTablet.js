import { useSyncExternalStore } from 'react'

// True at tablet widths (761px to 1024px, the range home-tablet.css uses), live across rotation
// and resize. Home renders a few tablet-only elements with it; desktop markup is untouched.
const QUERY = '(min-width: 761px) and (max-width: 1024px)'
const mql = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(QUERY) : null

function subscribe(onChange) {
  if (!mql) return () => {}
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

export function useTablet() {
  return useSyncExternalStore(subscribe, () => (mql ? mql.matches : false), () => false)
}
