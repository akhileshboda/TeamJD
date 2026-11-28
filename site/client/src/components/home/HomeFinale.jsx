import { useEffect, useRef, useState } from 'react'
import FindYourFitLink from '../FindYourFitLink'
import Framed from './Framed'
import { pickResults, STRIP_COUNT } from './HomeResults'
import { useAssets } from '../../hooks/useAssets'
import SiteFoot from '../SiteFoot'
import { gates } from '../../kit/gates.js'

// The close: the hero's frame returns between the words of the one action, cycling through
// everyday clients, over a faint "In your corner." Then a plain footer with the links and socials.
// On Home this replaces the shared footer (Layout.jsx).
export default function HomeFinale({ results = [] }) {
  const resolveAsset = useAssets()
  const rootRef = useRef(null)
  const [shot, setShot] = useState(0)
  const photos = pickResults(results).slice(STRIP_COUNT, STRIP_COUNT + 3).map((r) => ({ src: resolveAsset(r.src), key: r.id }))
  const count = Math.max(photos.length, 1)

  // One living element: the frame steps to the next client every few seconds while it is on screen.
  useEffect(() => {
    const root = rootRef.current
    if (!root || gates.reduced) return undefined
    let timer = 0
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = setInterval(() => setShot((s) => (s + 1) % count), 2400)
    }, { threshold: 0.3 })
    io.observe(root)
    return () => { io.disconnect(); clearInterval(timer) }
  }, [count])

  return (
    <footer className="home-fin" data-tone="dark" role="contentinfo" ref={rootRef}>
      <div className="home-fin-stage">
        <p className="home-fin-word" data-fit aria-hidden="true">In your corner<span>.</span></p>
        <p className="home-fin-line">Start with a free 15‑minute call.</p>
        <FindYourFitLink className="home-fin-action" data-cta onPointerEnter={() => setShot((s) => (s + 1) % count)}>
          <span className="w">Find your</span>
          <span className="home-fin-frame" aria-hidden="true">
            {photos.map((photo, index) => (
              <Framed key={photo.key} className={`home-fin-shot${index === shot % count ? ' is-on' : ''}`} src={photo.src} />
            ))}
          </span>
          <span className="w fit">fit<span className="home-fin-arrow" aria-hidden="true" /></span>
        </FindYourFitLink>
      </div>

      <SiteFoot />
    </footer>
  )
}
