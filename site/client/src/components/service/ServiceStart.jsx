import FindYourFitLink from '../FindYourFitLink'
import CompetitionPrepBookingAction from '../CompetitionPrepBookingAction'
import { isApplicationService, resolveServiceAction } from '../../utils/bookingLinks'
import { CONSULTATION_PRICING_COPY } from '../../utils/servicePricing'
import { roomOf, toneOf } from './path'

// The price as the CMS has it: the first tier large, any others beneath it; a consultation-priced
// service says so.
function priceOf(service) {
  const tiers = service.pricing?.mode === 'priced' ? (service.pricing.tiers || []).filter((t) => t.price) : []
  if (!tiers.length) return { main: CONSULTATION_PRICING_COPY, unit: null, more: [], note: service.pricing?.note || null }
  const [first, ...rest] = tiers
  return {
    main: first.price,
    unit: [first.unit, first.label && rest.length ? `(${first.label.toLowerCase()})` : null].filter(Boolean).join(' '),
    more: rest.map((t) => `${t.label}: ${t.price}${t.unit ? ` ${t.unit}` : ''}`),
    note: service.pricing?.note || null,
  }
}

// Act 4 (SERVICE-DETAIL-BRIEF.md): the questions a visitor still has, answered from the CMS (who it's
// for, the facts, the venue, the federations), then the one action with the price last, beside the
// button (site-wide rule 5). ServiceNext closes the page. Competition prep's Apply books the prep assessment until Jake's form
// exists, and says readiness comes first (utils/bookingLinks.js decides the destination).
export default function ServiceStart({ id, service, services, step, tone }) {
  const action = resolveServiceAction(service)
  const applying = isApplicationService(service)
  const price = priceOf(service)
  const who = (service.who_its_for || []).filter(Boolean)
  const facts = (service.facts || []).filter((f) => f.label && f.value)
  const venue = service.venue?.name ? service.venue : null
  const federations = (service.federations || []).filter(Boolean)
  return (
    <section
      id={id}
      className={`svd-start ${roomOf(tone)}`}
      data-tone={toneOf(tone)}
      style={{ '--act-bg': tone }}
      aria-labelledby="svd-start-title"
    >
      <h2 id="svd-start-title" className="jd-display svd-start-title">{step.start}</h2>

      <dl className="svd-start-qa">
        {who.length ? (
          <div data-cms-section="who">
            <dt className="jd-display">Who is it for?</dt>
            <dd>
              <ul className="svd-start-who">{who.map((line) => <li key={line}>{line}</li>)}</ul>
            </dd>
          </div>
        ) : null}

        {facts.length || venue || federations.length ? (
          <div data-cms-section="facts">
            <dt className="jd-display">How does it work?</dt>
            <dd>
              {facts.length ? (
                <dl className="svd-start-facts">
                  {facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.url ? <a className="jd-link" href={fact.url} target="_blank" rel="noopener noreferrer">{fact.value}</a> : fact.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {venue ? (
                <p className="svd-start-note" data-cms-section="venue">
                  <b>{venue.name}</b>{venue.address ? `, ${venue.address}` : ''}. {venue.description || ''}
                </p>
              ) : null}
              {federations.length ? (
                <p className="svd-start-note"><b>Federations:</b> {federations.join(', ')}.</p>
              ) : null}
            </dd>
          </div>
        ) : null}

        <div className="svd-start-book" data-cms-section="prices">
          <dt className="jd-display">What does it cost?</dt>
          <dd>
            <p className="svd-start-price">
              <b>{price.main}</b>
              {price.unit ? <span> {price.unit}</span> : null}
            </p>
            {price.more.map((line) => <p key={line} className="svd-start-more">{line}.</p>)}
            {price.note ? <p className="svd-start-more">{price.note}</p> : null}
            {applying && action.assessment ? (
              <p className="svd-start-more">Readiness is assessed first: applying books a 30-minute prep assessment.</p>
            ) : null}
            <div className="svd-start-actions" data-cms-section="card">
              {applying ? (
                <CompetitionPrepBookingAction service={service} services={services} className="jd-cta" data-cta>
                  {action.label} <span aria-hidden="true" className="jd-arrow" />
                </CompetitionPrepBookingAction>
              ) : action.href ? (
                <a
                  className="jd-cta"
                  href={action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta
                  data-analytics-event="booking_click"
                  data-analytics-location={`service_${service.id}_start`}
                  data-analytics-id={service.id}
                >
                  {action.label} <span aria-hidden="true" className="jd-arrow" />
                </a>
              ) : null}
              <FindYourFitLink className="jd-link">Not sure it&rsquo;s you? Find Your Fit</FindYourFitLink>
            </div>
          </dd>
        </div>
      </dl>

    </section>
  )
}
