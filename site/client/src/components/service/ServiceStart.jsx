import FindYourFitLink from '../FindYourFitLink'
import CompetitionPrepBookingAction from '../CompetitionPrepBookingAction'
import { isApplicationService, resolveServiceAction } from '../../utils/bookingLinks'
import { CONSULTATION_PRICING_COPY } from '../../utils/servicePricing'
import Framed from '../home/Framed'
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
export default function ServiceStart({ id, service, services, step, tone, photo }) {
  const action = resolveServiceAction(service)
  const applying = isApplicationService(service)
  const price = priceOf(service)
  const who = (service.who_its_for || []).filter(Boolean)
  const venue = service.venue?.name ? service.venue : null
  // who it's for, as one sentence: "For you if you want …, you're new …, or you've stalled …"
  const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1)
  const whoLine = who.length ? `For you if ${who.slice(0, 3).map(lower).reduce((acc, t, i, arr) => acc + (i === 0 ? '' : i === arr.length - 1 ? ', or ' : ', ') + t, '')}.` : ''
  return (
    <section
      id={id}
      className={`svd-start ${roomOf(tone)}${photo ? ' has-photo' : ''}`}
      data-tone={toneOf(tone)}
      style={{ '--act-bg': tone }}
      aria-labelledby="svd-start-title"
    >
      <h2 id="svd-start-title" className="jd-display svd-start-title">{step.start}</h2>

      <div className="svd-start-copy">
        {whoLine ? <p className="svd-start-who-line" data-cms-section="who">{whoLine}</p> : null}
        {service.expectation_title ? <p className="jd-display svd-start-deal">{service.expectation_title}</p> : null}
        {service.expectation_lede ? <p className="svd-start-note">{service.expectation_lede}</p> : null}
        {venue ? (
          <p className="svd-start-note" data-cms-section="venue">
            <b>{venue.name}</b>{venue.address ? `, ${venue.address}` : ''}.
          </p>
        ) : null}
      </div>
      {photo ? (
        <figure className="svd-start-pic">
          <Framed src={photo.src} alt={photo.alt} style={{ objectPosition: photo.pos, objectFit: photo.fit }} />
        </figure>
      ) : null}
      <dl className="svd-start-qa">
        <div className="svd-start-book" data-cms-section="prices">
          <dt className="jd-display">{price.main === CONSULTATION_PRICING_COPY ? 'How is it priced?' : 'What does it cost?'}</dt>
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
