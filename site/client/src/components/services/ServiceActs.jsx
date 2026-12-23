import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Framed from '../home/Framed'
import FindYourFitLink from '../FindYourFitLink'
import { framedImageStyle, useAssets, useMedia } from '../../hooks/useAssets'
import { isApplicationService, resolveServiceAction } from '../../utils/bookingLinks'
import { serviceTitle } from '../../utils/serviceName'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// The four services as one path, everyday first and the stage last (SERVICES-BRIEF.md). The signature:
// the lights go down. Each act sits a step darker than the one before, from the ice room to show day.
// Every word on an act comes from the CMS: the service's name, its one-line description, its booking
// link, and its own clients' results as proof, so Jake can change all of it. The detail
// lives on each service page. Photos are dashboard spots (services-page.act-1…4); none is stock.
const PATH = [
  { id: 'personal-training', tone: 'light', bg: '#dbeaf3', photo: `${R2}/site-assets/gallery/gallery-social-facebook-training-detail-2019.webp`, alt: 'Side profile of Jake in a gym', fit: 'contain' },
  { id: 'online-coaching', tone: 'light', bg: '#b8cbd6', photo: `${R2}/cms/production/instagram-everyday-client-wins-09-v2.webp`, alt: 'An online client’s check-in photo in her mirror: four kilos down and more muscle', pos: '50% 30%', proofIsPicture: true },
  { id: 'posing-only', tone: 'dark', bg: '#20262a', photo: `${R2}/cms/production/instagram-client-sezthebezt-2026-10-16-02.webp`, alt: 'Sarah posing on stage in a blue one-piece', pos: '50% 30%' },
  { id: 'competition-prep', tone: 'dark', bg: '#0c0e10', photo: `${R2}/cms/production/instagram-competitor-maxine-state-2025-v2.webp`, alt: 'Maxine on stage with her title', pos: '50% 35%' },
]

// This service's own clients, from the results Jake publishes: featured first, at most three.
function proofFor(results, service, excludedSrc, resolveAsset) {
  const mine = results.filter((r) => r.location === service.name && r.src && r.caption && resolveAsset(r.src).split('?')[0] !== excludedSrc?.split('?')[0])
  return [...mine.filter((r) => r.featured), ...mine.filter((r) => !r.featured)].slice(0, 3)
}

// Three results in one row, each photo whole at its own shape (never cropped), scaled so the row
// fills the column exactly. Each opens that client's story on the Results page.
function Proof({ results, maxHeight = 300 }) {
  const resolveAsset = useAssets()
  const rowRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [ratios, setRatios] = useState({})
  useLayoutEffect(() => {
    const el = rowRef.current
    if (!el) return undefined
    const measure = () => setWidth(el.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const gap = 16
  const ars = results.map((r) => ratios[r.id] || 0.8)
  const sum = ars.reduce((a, b) => a + b, 0)
  const h = width ? Math.min(maxHeight, (width - gap * (results.length - 1)) / sum) : 0
  return (
    <ul className="svc-proof" ref={rowRef}>
      {results.map((r, i) => (
        <li key={r.id} style={h ? { width: Math.floor(ars[i] * h) } : undefined}>
          <Link to={`/results?view=${encodeURIComponent(r.id)}`} className="svc-proof-tile">
            <span className="svc-proof-pic" style={h ? { height: Math.floor(h) } : undefined}>
              <img
                src={resolveAsset(r.src)}
                alt={r.alt || ''}
                loading="lazy"
                decoding="async"
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: ht } = e.currentTarget
                  if (w && ht) setRatios((all) => ({ ...all, [r.id]: Math.min(1.6, Math.max(0.5, w / ht)) }))
                }}
              />
            </span>
            <span className="svc-proof-cap">{r.caption}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Act({ service, step, index, spot, results }) {
  const media = useMedia()
  const resolveAsset = useAssets()
  const photo = media(`services-page.act-${spot}`, step.photo, step.alt)
  const action = resolveServiceAction(service)
  // A gated service (competition prep) never shows a booking link here: its button goes to its own
  // page, where the application gate lives (utils/bookingLinks.js).
  const gated = isApplicationService(service)
  const proof = proofFor(results, service, step.proofIsPicture && !photo.replaced ? null : photo.src, resolveAsset)
  const name = serviceTitle(service.name)
  return (
    <section
      className={`svc-act svc-act--${index % 2 ? 'right' : 'left'} svc-act--${step.id}`}
      data-tone={step.tone}
      style={{ '--act-bg': step.bg }}
      data-cms-section="services"
      aria-labelledby={`svc-${service.slug}`}
    >
      <header className="svc-act-head">
        <h2 id={`svc-${service.slug}`} className="jd-display">{name}.</h2>
      </header>
      {/* online coaching shows its clients' check-ins instead of one photo, unless Jake sets his own */}
      {step.proofIsPicture && proof.length > 1 && !photo.replaced ? null : (
        <figure className="svc-act-pic" data-cms-section={photo.slotId}>
          <Framed src={photo.src} alt={photo.alt} style={photo.replaced ? framedImageStyle(photo) : { objectPosition: step.pos, objectFit: step.fit }} />
        </figure>
      )}
      <div className="svc-act-body" data-reveal>
        {service.short_description ? <p className="svc-act-line jd-display">{service.short_description}</p> : null}
        {proof.length ? (
          <div className="svc-act-proof" data-cms-section="results">
            <Proof results={proof} maxHeight={step.proofIsPicture ? 460 : 300} />
          </div>
        ) : null}
        <div className="svc-act-actions">
          {gated || !action.href ? (
            <Link className="jd-cta" to={`/services/${service.slug}`} data-analytics-event="service_discovery" data-analytics-location="services_path" data-analytics-id={service.id}>
              {gated ? action.label : `About ${name.toLowerCase()}`} <span aria-hidden="true" className="jd-arrow" />
            </Link>
          ) : (
            <a className="jd-cta" href={action.href} target="_blank" rel="noopener noreferrer" data-analytics-event="booking_click" data-analytics-location="services_path" data-analytics-id={service.id}>
              {action.label} <span aria-hidden="true" className="jd-arrow" />
            </a>
          )}
          {/* no price on the overview: it shows only at the foot of each service's own page (Akhil, 2026-11-29) */}
          {!gated && action.href ? (
            <Link className="jd-link svc-act-more" to={`/services/${service.slug}`} data-analytics-event="service_discovery" data-analytics-location="services_path" data-analytics-id={service.id}>
              Everything about {name.toLowerCase()}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default function ServiceActs({ services = [], results = [] }) {
  // spot follows the service, not its position, so a hidden service never shifts the photos
  const acts = PATH.map((step, i) => ({ step, spot: i + 1, service: services.find((s) => s.id === step.id) })).filter((a) => a.service)
  if (!acts.length) return null
  return (
    <>
      {acts.map(({ step, spot, service }, index) => (
        <Act key={service.id} service={service} step={step} index={index} spot={spot} results={results} />
      ))}
      {/* the end of the path, on its own band so no act's photo runs behind it */}
      <section className="svc-close" data-tone="dark" aria-label="Find your fit">
        <p className="jd-display">Not sure which is you?</p>
        <FindYourFitLink className="jd-cta" data-cta>
          Find Your Fit <span aria-hidden="true" className="jd-arrow" />
        </FindYourFitLink>
      </section>
    </>
  )
}
