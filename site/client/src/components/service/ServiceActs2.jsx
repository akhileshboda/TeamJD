import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAssets } from '../../hooks/useAssets'
import { balancedWidths, rowSpec } from '../results/balancedRows'
import { roomOf, toneOf } from './path'

// The acts a service page is built from (docs/redesign/SERVICE-DETAIL-BRIEF.md, redesigned 2026-11-29
// with agent-skills page-design). Each page picks its own acts in its own order (ServiceDetailPage.jsx),
// so no two service pages share a skeleton. Every word comes from the CMS service or its results.

// This service's own clients, from the results Jake publishes: featured first.
export function serviceResults(results = [], service, max = 12) {
  if (!service) return []
  const mine = results.filter((r) => r.location === service.name && r.src && (r.caption || r.name))
  return [...mine.filter((r) => r.featured), ...mine.filter((r) => !r.featured)].slice(0, max)
}

// The service's own clients as one wall of whole photos, in even rows that fill the width (never
// cropped), each opening its story on the Results page.
export function ServiceWall({ id, title, results, tone }) {
  const resolveAsset = useAssets()
  const gridRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [ratios, setRatios] = useState({})
  useLayoutEffect(() => {
    const el = gridRef.current
    if (!el) return undefined
    const measure = () => setWidth(el.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [results.length])
  if (!results.length) return null
  const widths = width && typeof window !== 'undefined'
    ? balancedWidths(results.map((r) => ratios[r.id] || 0.8), width, rowSpec(window.innerWidth, true))
    : []
  return (
    <section className={`svd-wall ${roomOf(tone)}`} data-tone={toneOf(tone)} style={{ '--act-bg': tone }} aria-labelledby={`${id}-title`} data-cms-section="results">
      <header className="svd-wall-head">
        <h2 id={`${id}-title`} className="jd-display">{title}</h2>
        <Link className="jd-link" to="/results">Every client&rsquo;s story</Link>
      </header>
      <ul className="svd-wall-grid" ref={gridRef}>
        {results.map((r, i) => (
          <li key={r.id} style={widths[i] ? { width: widths[i] } : undefined}>
            <Link className="svd-wall-tile" to={`/results?view=${encodeURIComponent(r.id)}`}>
              <span className="svd-wall-pic" style={{ aspectRatio: ratios[r.id] || 0.8 }}>
                <img
                  src={resolveAsset(r.src)}
                  alt={r.alt || ''}
                  loading="lazy"
                  decoding="async"
                  onLoad={(e) => {
                    const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                    if (w && h) setRatios((all) => ({ ...all, [r.id]: Math.min(1.6, Math.max(0.5, w / h)) }))
                  }}
                />
              </span>
              <span className="svd-wall-cap">{r.caption || r.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
