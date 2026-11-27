import { useEffect } from 'react'
import { boot } from '../kit/boot.js'

// Starts the vendored web-kit runtime (smooth scroll, scroll acts, beats, reveals, tones) on one
// page root and tears it down on unmount. Home is a lazy page that waits for its content and the
// fonts before it renders (App.jsx lazyPage), so the markup is complete when this runs.
export function useKit(ref) {
  useEffect(() => {
    if (!ref.current) return undefined
    return boot(ref.current)
  }, [ref])
}
