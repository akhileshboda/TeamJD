import { useState } from 'react'
import { Link } from 'react-router-dom'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Everyday paths first, the stage last. One plain line each, plus tags written as the phrases
// people search for (they are real page text, so they count for search). The built-in photos are real ones
// until Jake sets each service's photo in the dashboard (services.<slug>.hero).
const ORDER = ['online-coaching', 'personal-training', 'posing-only', 'competition-prep']
const EXTRA = {
  'online-coaching': { line: 'Your plan in our app, messages straight to Jake, and a live video call every fortnight.', note: 'Anywhere', tags: ['Online fitness coach', 'Fat loss', 'Body recomposition', 'Nutrition coaching'], img: `${R2}/cms/development/instagram-transformation-brooke-client-wins-06-v2.webp`, pos: '50% 28%', caption: 'Brooke, five weeks into online coaching.' },
  'personal-training': { line: 'One on one at Form First in Thebarton, or bring a training partner.', note: 'In person, Thebarton', tags: ['Personal trainer Adelaide', 'Thebarton gym', 'Strength training', 'Partner sessions'], img: `${R2}/site-assets/services/form-first-thebarton-training-floor.webp`, pos: '50% 55%', caption: 'Form First Studio, Thebarton.' },
  'posing-only': { line: 'One on one work on your poses, your walk and your stage presence.', note: 'One session or a series', tags: ['Posing coach Adelaide', 'Bodybuilding posing', 'Mandatory poses', 'Stage presence'], img: `${R2}/site-assets/misc/whatsapp-image-2026-06-16-at-12-41-29.webp`, pos: '50% 30%', caption: 'Jake running a posing session.' },
  'competition-prep': { line: 'Every week from your first prep check-in to stage day, planned with you.', note: 'By application', tags: ['Natural bodybuilding prep', 'ICN competition prep', 'Peak week', 'Contest prep Adelaide'], img: `${R2}/cms/development/instagram-client-gabidollarfit-2026-10-07-07.webp`, pos: '50% 22%', caption: 'Gabi, Ms Swimsuit overall 2026.' },
}

// No prices on Home: a number before the first conversation puts people off. Prices live on each
// service page.
function noteFor(service, extra) {
  if (extra.note) return extra.note
  return service.pricing?.mode === 'consultation' ? 'Starts with a call' : ''
}

// Four rows that never change size, beside one pinned panel. Hovering or focusing a row swaps the
// panel; nothing on the page moves, so hover can't land on the wrong row. On phones every service
// shows its photo and details inline under its name.
export default function HomeServices({ services = [] }) {
  const media = useMedia()
  const [active, setActive] = useState(0)
  const rank = (s) => { const i = ORDER.indexOf(s.id); return i === -1 ? ORDER.length : i }
  const rows = [...services].sort((a, b) => rank(a) - rank(b)).map((service) => {
    const extra = EXTRA[service.id] || {}
    const photo = media(`services.${service.slug}.hero`, extra.img || service.hero_image, service.name)
    return {
      service,
      extra,
      photo,
      style: photo.replaced ? framedImageStyle(photo) : { objectPosition: extra.pos },
      tags: extra.tags || (service.facts || []).map((f) => f.value).filter(Boolean).slice(0, 3),
    }
  })
  if (!rows.length) return null

  const detail = ({ service, extra, photo, style, tags }, loading) => (
    <>
      <span className="svc-photo">
        <img src={photo.src} alt="" style={style} loading={loading} decoding="async" />
        {!photo.replaced && extra.caption ? <span className="cap">{extra.caption}</span> : null}
      </span>
      <span className="svc-copy">
        {noteFor(service, extra) ? <span className="where">{noteFor(service, extra)}</span> : null}
        <span className="line">{extra.line || service.tagline}</span>
        {tags.length ? <span className="tags">{tags.map((t) => <span key={t} className="tag">{t}</span>)}</span> : null}
        <span className="go">See {service.name}<span className="jd-arrow" aria-hidden="true" /></span>
      </span>
    </>
  )

  return (
    <section className="home-svc" data-tone="dark" data-cms-section="services" aria-labelledby="home-svc-title">
      <h2 id="home-svc-title" className="jd-display">Four ways to work with Jake.</h2>
      <div className="home-svc-board">
        <ul className="home-svc-list">
          {rows.map((row, index) => (
            <li key={row.service.id} className={`home-svc-row${index === active ? ' is-on' : ''}`}>
              <Link
                to={`/services/${row.service.slug}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <span className="name">{row.service.name}</span>
                <span className="chev" aria-hidden="true" />
              </Link>
              <Link className="home-svc-inline" to={`/services/${row.service.slug}`} tabIndex={-1} aria-hidden="true">
                {detail(row, 'lazy')}
              </Link>
            </li>
          ))}
        </ul>
        <div className="home-svc-panel" aria-live="polite">
          {rows.map((row, index) => (
            <Link
              key={row.service.id}
              to={`/services/${row.service.slug}`}
              className={`home-svc-card${index === active ? ' is-on' : ''}`}
              tabIndex={index === active ? 0 : -1}
              aria-hidden={index === active ? undefined : 'true'}
            >
              {detail(row, 'eager')}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
