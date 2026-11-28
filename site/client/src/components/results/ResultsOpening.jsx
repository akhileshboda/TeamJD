import Framed from '../home/Framed'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
import { usePhone } from '../../hooks/usePhone'
import { serviceTitle } from '../../utils/serviceName'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Results' opening (RESULTS-BRIEF.md), in the light. The whole library is the proof, so the opening
// says so with numbers counted from the CMS, then hands over the service filter for everything below.
// The photo is a dashboard spot (results-page.opening): Gabi backstage, off the stage, as a person.
export default function ResultsOpening({ counts, filters, active, onFilter, notice, onClear }) {
  const media = useMedia()
  const phone = usePhone()
  const photo = media(
    'results-page.opening',
    `${R2}/cms/development/instagram-client-gabidollar-2026-10-16-06.webp`,
    'Gabi backstage at ICN South Australia, smiling, in a training jacket',
  )
  const numbers = [
    { value: counts.total, label: counts.total === 1 ? 'result' : 'results', href: null },
    { value: counts.everyday, label: 'everyday changes', href: '#everyday' },
    { value: counts.stage, label: 'on stage', href: '#stage' },
  ].filter((item) => item.value > 0 || item.href === null)

  return (
    <section className="res-open" data-tone="light" aria-labelledby="results-title">
      <h1 id="results-title" className="jd-display res-open-title" tabIndex={-1}>
        Every result here is <em>real</em>.
      </h1>
      <figure className="res-open-pic" data-cms-section={photo.slotId}>
        <Framed src={photo.src} alt={photo.alt} style={framedImageStyle(photo) || { objectPosition: '50% 20%' }} loading="eager" />
      </figure>
      <p className="res-open-lede">
        {phone
          ? 'Real clients, no stock photos. Everyday changes first, then the stage.'
          : 'No stock photos and no models. Every one is a Team JD client: everyday changes first, then the stage.'}
      </p>
      <dl className="res-open-counts">
        {numbers.map((item) => (
          <div key={item.label}>
            <dt>
              {item.href ? (
                // scroll in place: a #hash in the URL would be dropped by the next filter change and
                // send the page back to the top (components/ScrollToTop.jsx)
                <a href={item.href} onClick={(event) => { event.preventDefault(); document.querySelector(item.href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
                  {item.label}
                </a>
              ) : item.label}
            </dt>
            <dd className="jd-display">{item.value}</dd>
          </div>
        ))}
      </dl>
      {filters.length > 1 ? (
        <div className="res-filter" role="group" aria-label="Show results by service">
          <button type="button" className="res-pill" aria-pressed={!active} onClick={() => onFilter('')}>
            Every service <span>{counts.total}</span>
          </button>
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className="res-pill"
              aria-pressed={active === item.id}
              onClick={() => onFilter(item.id)}
            >
              {serviceTitle(item.name)} <span>{item.count}</span>
            </button>
          ))}
        </div>
      ) : null}
      <p className="res-open-notice" aria-live="polite">
        {notice ? (
          <>
            {notice} <button type="button" className="jd-link" onClick={onClear}>Show every result</button>
          </>
        ) : null}
      </p>
    </section>
  )
}
