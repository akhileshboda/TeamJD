import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ContactMediaReel from '../ContactMediaReel'
import FindYourFitLink from '../FindYourFitLink'
import ContactEnquiry from './ContactEnquiry'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
import { isApplicationService, resolveServiceAction } from '../../utils/bookingLinks'
import { serviceTitle } from '../../utils/serviceName'

// Contact (docs/redesign/CONTACT-BRIEF.md): a plain page, quiet and useful, in Home's system. Find Your
// Fit leads, then the details: where Form First is, how to reach Jake, and a booking link for each
// service. The tone ladder runs from the dark opening up into the ice room and back down to graphite.
// The only photo spot is the reel (contact.reel). Everything else is type, as the brief allocates no
// fresh photos to Contact.

// The ways to start, as one index under the headline. It stands in for a photo until Jake uploads his
// own reel (contact.reel): no fresh photo is allocated to Contact, so the opening is type, never a
// borrowed brand film.
const WAYS = [
  { key: 'fit', title: 'Find Your Fit', line: 'A few questions, then a free 15-minute call.' },
  { key: 'book', title: 'Book a session', line: 'Straight to the booking link for each service.', href: '#contact-book' },
  { key: 'ask', title: 'Ask a question', line: 'Email, Instagram or the form below.', href: '#contact-enquiry' },
  { key: 'visit', title: 'Train in Thebarton', line: 'Form First, where personal training happens.', href: '#contact-visit' },
]

function WayRow({ way }) {
  const inner = (
    <>
      <span className="ct-start-title jd-display">{way.title}</span>
      <span className="ct-start-line">{way.line}</span>
      <span className="ct-start-go" aria-hidden="true" />
    </>
  )
  return way.href
    ? <a className="ct-start" href={way.href}>{inner}</a>
    : <FindYourFitLink className="ct-start" data-cta>{inner}</FindYourFitLink>
}

// Act 1: Find Your Fit, then the ways to start (or Jake's own reel, once he uploads one).
export function ContactOpening() {
  const media = useMedia()
  const reel = media('contact.reel', '')
  return (
    <section className="ct-open" data-tone="dark" aria-labelledby="contact-title">
      <div className="ct-open-head">
        <h1 id="contact-title" className="jd-display">Let&rsquo;s find your fit.</h1>
        <div className="ct-open-act">
          <p>Answer a few questions and I&rsquo;ll point you to the coaching that suits you.</p>
          {reel.replaced ? (
            <div className="ct-open-links">
              <FindYourFitLink className="jd-cta" data-cta>
                Find Your Fit <span aria-hidden="true" className="jd-arrow" />
              </FindYourFitLink>
            </div>
          ) : null}
        </div>
      </div>
      {reel.replaced ? (
        <div className="ct-open-reel">
          <ContactMediaReel videoSrc={reel.src} poster={reel.poster} style={framedImageStyle(reel)} trim={reel.trim} />
          <div className="jd-marks" aria-hidden="true"><i /><i /><i /><i /></div>
        </div>
      ) : (
        <nav className="ct-starts" aria-label="Ways to start">
          {WAYS.map((way) => <WayRow key={way.key} way={way} />)}
        </nav>
      )}
    </section>
  )
}

function mapsQuery(venue) {
  return [venue.name, venue.address].filter(Boolean).join(', ')
}

// Act 2: where Form First is. The address comes from the personal training service's venue in the CMS
// (Dashboard → Services), the one place it is kept. The map is a designed poster until it is asked for:
// nothing loads from Google until the visitor clicks.
export function ContactVisit({ services = [] }) {
  const training = services.find((s) => s.id === 'personal-training')
  const online = services.find((s) => s.id === 'online-coaching')
  const venue = training?.venue
  const [mapOn, setMapOn] = useState(false)
  const mapRef = useRef(null)
  if (!venue?.address) return null
  const query = mapsQuery(venue)
  const directions = training.facts?.find((f) => f.url && /maps/.test(f.url))?.url
    || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  const showMap = () => {
    setMapOn(true)
    requestAnimationFrame(() => mapRef.current?.focus())
  }
  return (
    <section className="ct-visit" id="contact-visit" data-tone="light" data-cms-section="services" aria-labelledby="ct-visit-title">
      <div className="ct-visit-copy" data-reveal>
        <h2 id="ct-visit-title" className="jd-display">Train with me in person.</h2>
        <address className="ct-visit-address">
          <b>{venue.name}</b>
          <span>{venue.address}</span>
        </address>
        <p className="ct-visit-note">
          Personal training happens here.{online ? ' Online coaching works from anywhere.' : null}
        </p>
        <a className="jd-link" href={directions} target="_blank" rel="noopener noreferrer">
          Get directions<span className="sr-only"> (opens Google Maps)</span>
        </a>
      </div>
      <div className="ct-map">
        {mapOn ? (
          <iframe
            ref={mapRef}
            className="ct-map-frame"
            title={`Map of ${query}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="ct-map-poster">
            <span className="ct-map-grid" aria-hidden="true" />
            <span className="ct-map-pin" aria-hidden="true" />
            <p className="ct-map-place jd-display" aria-hidden="true">{venue.address.split(',').pop().replace(/\b(SA|NSW|VIC|QLD|WA|TAS|NT|ACT)\b.*$/, '').trim() || venue.name}</p>
            <button type="button" className="jd-cta ct-map-load" onClick={showMap}>
              Show the map <span aria-hidden="true" className="jd-arrow" />
            </button>
            <p className="ct-map-note">Loads Google Maps.</p>
          </div>
        )}
        <div className="jd-marks" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
    </section>
  )
}

// Act 3: how to reach Jake. Email and socials from the dashboard's settings, as plain links (the photo
// strip they used to sit over repeated Home), beside the enquiry form.
export function ContactWrite({ contact }) {
  return (
    <section className="ct-write" id="contact-enquiry" data-tone="light" aria-labelledby="contact-enquiry-title">
      <div className="ct-write-copy" data-reveal>
        <h2 id="contact-enquiry-title" className="jd-display">Ask me directly.</h2>
        <p>For a general question, or context that doesn&rsquo;t need a booking, send it here.</p>
        <ul className="ct-ways" aria-label="Other ways to reach Jake">
          {contact.email ? (
            <li><a href={`mailto:${contact.email}`}><span>Email</span> <b>{contact.email}</b></a></li>
          ) : null}
          {contact.instagramUrl ? (
            <li>
              <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer">
                <span>Instagram</span> <b>{contact.instagramHandle ? `@${contact.instagramHandle}` : 'Team JD'}</b>
              </a>
            </li>
          ) : null}
          {contact.facebookUrl ? (
            <li>
              <a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer">
                <span>Facebook</span> <b>Jake Dedert, Team JD Coaching</b>
              </a>
            </li>
          ) : null}
        </ul>
      </div>
      <div className="ct-write-form">
        <ContactEnquiry />
      </div>
    </section>
  )
}

// The same order as the Services page: everyday first, the stage last.
const ORDER = ['personal-training', 'online-coaching', 'posing-only', 'competition-prep']

function price(service) {
  const tiers = service.pricing?.mode === 'priced' ? service.pricing.tiers || [] : []
  if (!tiers.length) return { main: 'Priced after a consult', more: null }
  const [first, ...rest] = tiers
  return { main: `${first.price} ${first.unit || ''}`.trim(), more: rest.map((t) => `${t.label}: ${t.price} ${t.unit || ''}`.trim()).join('. ') || null }
}

// Act 4: book. One row per service from the CMS, its price beside its booking button, last on the page
// (prices come last, Akhil 2026-11-27). Competition prep never shows a booking link: it goes to its own
// page, where the application gate lives (utils/bookingLinks.js).
export function ContactBook({ services = [] }) {
  const rows = ORDER.map((id) => services.find((s) => s.id === id)).filter(Boolean)
  if (!rows.length) return null
  return (
    <section className="ct-book" id="contact-book" data-tone="dark" data-cms-section="services" aria-labelledby="ct-book-title">
      <h2 id="ct-book-title" className="jd-display">Book straight in.</h2>
      <ul className="ct-book-list">
        {rows.map((service) => {
          const action = resolveServiceAction(service)
          const gated = isApplicationService(service)
          const cost = price(service)
          const facts = (service.facts || []).slice(0, 2).map((f) => f.value).join(' · ')
          return (
            <li key={service.id} className="ct-book-row" data-reveal>
              <div className="ct-book-name">
                <h3 className="jd-display">{serviceTitle(service.name)}</h3>
                {facts ? <p>{facts}</p> : null}
              </div>
              <p className="ct-book-price">
                <b>{cost.main}</b>
                {cost.more ? <span>{cost.more}</span> : null}
              </p>
              <div className="ct-book-actions">
                {gated || !action.href ? (
                  <Link className="jd-cta" to={`/services/${service.slug}`} data-analytics-event="service_discovery" data-analytics-location="contact_book" data-analytics-id={service.id}>
                    {gated ? action.label : `About ${service.name.toLowerCase()}`} <span aria-hidden="true" className="jd-arrow" />
                  </Link>
                ) : (
                  <a className="jd-cta" href={action.href} target="_blank" rel="noopener noreferrer" data-analytics-event="booking_click" data-analytics-location="contact_book" data-analytics-id={service.id}>
                    {action.label} <span aria-hidden="true" className="jd-arrow" />
                  </a>
                )}
                {!gated && action.href ? (
                  <Link className="jd-link" to={`/services/${service.slug}`}>
                    About {serviceTitle(service.name).toLowerCase()}
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
