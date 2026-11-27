import { Link } from 'react-router-dom'
import Framed from '../home/Framed'
import FindYourFitLink from '../FindYourFitLink'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
import { isApplicationService, resolveServiceAction } from '../../utils/bookingLinks'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// The four services as one path, everyday first and the stage last (SERVICES-BRIEF.md). The signature:
// the lights go down. Each act sits a step darker than the one before, from the ice room to show day.
// Every word on an act comes from the CMS service (name, expectation line, who it's for, what's
// included, facts, pricing, booking link), so Jake can change it. Photos are dashboard spots
// (services-page.act-1…4); none is a stock photo.
const PATH = [
  { id: 'personal-training', tone: 'light', bg: '#dbeaf3', photo: '/api/assets/form-first-thebarton-machine-floor', alt: 'The machine floor at Form First in Thebarton' },
  { id: 'online-coaching', tone: 'light', bg: '#b8cbd6', photo: `${R2}/cms/development/instagram-everyday-client-wins-09-v2.webp`, alt: 'An online client’s check-in photo in her mirror: four kilos down and more muscle', pos: '50% 30%' },
  { id: 'posing-only', tone: 'dark', bg: '#20262a', photo: `${R2}/cms/development/instagram-client-sezthebezt-2026-10-08-04.webp`, alt: 'Sarah holding a front pose on stage at ICN South Australia', pos: '50% 30%' },
  { id: 'competition-prep', tone: 'dark', bg: '#0c0e10', photo: `${R2}/cms/development/instagram-client-teamjd-2025-06-28-04.webp`, alt: 'Three of Jake’s athletes on stage at ICN Nationals with their medals', pos: '50% 35%' },
]

function price(service) {
  const tiers = service.pricing?.mode === 'priced' ? service.pricing.tiers || [] : []
  if (!tiers.length) return { main: 'Priced after a consult', more: null }
  const [first, ...rest] = tiers
  return { main: `${first.price} ${first.unit || ''}`.trim(), more: rest.map((t) => `${t.label}: ${t.price} ${t.unit || ''}`.trim()).join('. ') || null }
}

function Act({ service, step, index, spot, last }) {
  const media = useMedia()
  const photo = media(`services-page.act-${spot}`, step.photo, step.alt)
  const cost = price(service)
  const action = resolveServiceAction(service)
  // A gated service (competition prep) never shows a booking link here: its button goes to its own
  // page, where the application gate lives (utils/bookingLinks.js).
  const gated = isApplicationService(service)
  const facts = (service.facts || []).slice(0, 3)
  return (
    <section
      className={`svc-act svc-act--${index % 2 ? 'right' : 'left'} svc-act--${step.id}`}
      data-tone={step.tone}
      style={{ '--act-bg': step.bg }}
      data-cms-section="services"
      aria-labelledby={`svc-${service.slug}`}
    >
      <header className="svc-act-head">
        <h2 id={`svc-${service.slug}`} className="jd-display">{service.name}.</h2>
      </header>
      <figure className="svc-act-pic" data-cms-section={photo.slotId}>
        <Framed src={photo.src} alt={photo.alt} style={framedImageStyle(photo) || (step.pos ? { objectPosition: step.pos } : undefined)} />
      </figure>
      <div className="svc-act-body" data-reveal>
        {service.expectation_title ? <p className="svc-act-line jd-display">{service.expectation_title}</p> : null}
        {service.expectation_lede ? <p className="svc-act-lede">{service.expectation_lede}</p> : null}
        {facts.length ? (
          <dl className="svc-act-facts">
            {facts.map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
        ) : null}
        <div className="svc-act-lists">
          {service.who_its_for?.length ? (
            <div>
              <h3>Who it&rsquo;s for</h3>
              <ul>{service.who_its_for.slice(0, 3).map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
          ) : null}
          {service.includes?.length ? (
            <div>
              <h3>What you get</h3>
              <ul>{service.includes.slice(0, 5).map((i) => <li key={i.title}>{i.title}</li>)}</ul>
            </div>
          ) : null}
        </div>
        {/* the price sits with the booking button, after the story, so it never leads (Akhil, 2026-11-27) */}
        <p className="svc-act-price">
          <b>{cost.main}</b>
          {cost.more ? <span>{cost.more}.</span> : null}
        </p>
        <div className="svc-act-actions">
          {gated || !action.href ? (
            <Link className="jd-cta" to={`/services/${service.slug}`} data-analytics-event="service_discovery" data-analytics-location="services_path" data-analytics-id={service.id}>
              {gated ? action.label : `About ${service.name.toLowerCase()}`} <span aria-hidden="true" className="jd-arrow" />
            </Link>
          ) : (
            <a className="jd-cta" href={action.href} target="_blank" rel="noopener noreferrer" data-analytics-event="booking_click" data-analytics-location="services_path" data-analytics-id={service.id}>
              {action.label} <span aria-hidden="true" className="jd-arrow" />
            </a>
          )}
          {!gated && action.href ? (
            <Link className="jd-link" to={`/services/${service.slug}`} data-analytics-event="service_discovery" data-analytics-location="services_path" data-analytics-id={service.id}>
              Everything about {service.name.toLowerCase()}
            </Link>
          ) : null}
        </div>
      </div>
      {last ? (
        <div className="svc-act-close">
          <p className="jd-display">Not sure which is you?</p>
          <FindYourFitLink className="jd-cta" data-cta>
            Find Your Fit <span aria-hidden="true" className="jd-arrow" />
          </FindYourFitLink>
        </div>
      ) : null}
    </section>
  )
}

export default function ServiceActs({ services = [] }) {
  // spot follows the service, not its position, so a hidden service never shifts the photos
  const acts = PATH.map((step, i) => ({ step, spot: i + 1, service: services.find((s) => s.id === step.id) })).filter((a) => a.service)
  if (!acts.length) return null
  return acts.map(({ step, spot, service }, index) => (
    <Act key={service.id} service={service} step={step} index={index} spot={spot} last={index === acts.length - 1} />
  ))
}
