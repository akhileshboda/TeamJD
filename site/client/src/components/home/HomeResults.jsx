import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Framed from './Framed'
import Lightbox from '../Lightbox'
import { useAssets } from '../../hooks/useAssets'
import { resultAudience } from '../../utils/resultsLibrary'
import { usePhone } from '../../hooks/usePhone'
import { useTablet } from '../../hooks/useTablet'

// The strip shows the first seven; the finale's frame takes the next three, so no photo repeats.
export const STRIP_COUNT = 7
const COUNT = 10

// Everyday clients lead, competitors follow: the strip shows the range of people Jake coaches.
export function pickResults(results) {
  const featuredFirst = (list) => [...list.filter((r) => r.featured), ...list.filter((r) => !r.featured)]
  const isEveryday = (r) => r.category === 'online' || resultAudience(r) === 'everyday'
  return [...featuredFirst(results.filter(isEveryday)), ...featuredFirst(results.filter((r) => !isEveryday(r)))].slice(0, COUNT)
}

function label(result) {
  const [who, ...rest] = String(result.caption || '').split(', ')
  return rest.length ? { who, what: rest.join(', ') } : { who: result.caption || result.name, what: '' }
}

// Each tile keeps its photo's own shape (fixed height, natural width), so before-and-afters are
// never cropped. A click opens the photo full size.
export default function HomeResults({ results = [] }) {
  const resolveAsset = useAssets()
  const stripRef = useRef(null)
  const [open, setOpen] = useState(null)
  const phone = usePhone()
  const tablet = useTablet()
  const touch = phone || tablet // phones and tablets swipe the strip; the rail replaces the arrows
  const railRef = useRef(null)
  const picks = pickResults(results).slice(0, STRIP_COUNT)

  // Phones: a thin rail under the strip shows how much there is and where you are in it, since
  // the arrow buttons are a desktop affordance. Written straight to CSS, no re-render per scroll.
  const syncRail = () => {
    const strip = stripRef.current
    const rail = railRef.current
    if (!strip || !rail) return
    const max = strip.scrollWidth - strip.clientWidth
    rail.style.setProperty('--sw', (strip.clientWidth / Math.max(strip.scrollWidth, 1)).toFixed(3))
    rail.style.setProperty('--sx', max > 0 ? (strip.scrollLeft / max).toFixed(3) : '0')
  }
  useEffect(() => {
    const strip = stripRef.current
    if (!touch || !strip) return undefined
    syncRail()
    const ro = new ResizeObserver(syncRail) // photos load late and widen the strip
    strip.querySelectorAll('figure').forEach((figure) => ro.observe(figure))
    return () => ro.disconnect()
  }, [touch, picks.length])

  if (!picks.length) return null

  const page = (dir) => {
    const strip = stripRef.current
    if (!strip) return
    strip.scrollBy({ left: dir * strip.clientWidth * 0.75, behavior: 'smooth' })
  }

  return (
    <section className="home-res" data-tone="light" data-cms-section="results" aria-labelledby="home-res-title">
      <div className="home-res-head">
        <h2 id="home-res-title" className="jd-display">Change looks different on <em>everyone</em>.</h2>
        <p>Losing fat, lifting heavy again after a back injury, eating more and weighing less. These are some of the people we coach.</p>
        <Link className="jd-link" to="/results">Every client&rsquo;s story</Link>
      </div>
      <div className="home-res-body">
        <div className="home-res-strip" ref={stripRef} tabIndex={0} role="region" aria-label="Client stories, scroll sideways" data-lenis-prevent onScroll={touch ? syncRail : undefined}>
          {picks.map((result) => {
            const { who, what } = label(result)
            const src = resolveAsset(result.src)
            return (
              <figure key={result.id}>
                <button
                  type="button"
                  className="home-res-tile"
                  aria-label={`${result.alt || who}. Open larger`}
                  onClick={(event) => setOpen({
                    src,
                    alt: result.alt || who,
                    caption: [result.caption, result.summary].filter(Boolean).join('. '),
                    trigger: event.currentTarget,
                  })}
                >
                  <Framed src={src} alt="" />
                </button>
                <figcaption><b>{who}</b>{what ? <span>{what}</span> : null}</figcaption>
              </figure>
            )
          })}
        </div>
        {touch ? <div className="home-res-rail" ref={railRef} aria-hidden="true"><i /></div> : null}
        <div className="home-res-nav">
          <button type="button" onClick={() => page(-1)} aria-label="Previous clients"><span className="jd-arrow jd-arrow--back" aria-hidden="true" /></button>
          <button type="button" onClick={() => page(1)} aria-label="More clients"><span className="jd-arrow" aria-hidden="true" /></button>
        </div>
      </div>
      <Lightbox image={open} onClose={() => setOpen(null)} />
    </section>
  )
}
