import { useMedia } from '../../hooks/useAssets'
import { spotPhoto } from './photos'
import { roomOf, toneOf } from './path'

// Each service page's session act (2026-11-29, after Akhil rejected the diagram acts and the generic
// stills): what doing the service with Jake looks like. One photo of Jake coaching it, full bleed, with
// one line over it, then the service's own words from the CMS and what's included, as sentences.
// The photo is the dashboard's body spot (services.<slug>.body); until Jake uploads a real one it is a
// real live-site photo or service result proof (photos.js).

// One line per service, each taken from that service's own CMS description.
const LINES = {
  'personal-training': <>I watch <em>every set.</em></>, // "He watches every set"
  'online-coaching': <>I read every <em>check-in.</em></>, // "he reads it himself"
  'posing-only': <>Set for <em>your build.</em></>, // "sets them for your build"
  'competition-prep': <>Until you walk <em>off stage.</em></>, // "until you walk off stage"
}

const sentence = (text) => (/[.!?]$/.test(String(text).trim()) ? String(text).trim() : `${String(text).trim()}.`)

export default function ServiceSession({ id, service, tone, split = false }) {
  const photo = spotPhoto(useMedia(), service, 'body')
  const includes = (service.includes || []).filter((i) => i.title)
  const venue = service.id === 'personal-training' ? service.venue : null
  const mapsUrl = (service.facts || []).find((f) => f.url)?.url
  return (
    <section
      className={`svs-session${split ? ' svs-session--split' : ''} ${roomOf(tone)}`}
      data-tone={toneOf(tone)}
      style={{ '--act-bg': tone }}
      aria-labelledby={`${id}-title`}
      data-cms-section="included"
    >
      <figure className={`svs-session-pic${photo?.fit === 'contain' ? ' is-whole-photo' : ''}`} data-cms-section={photo?.slotId}>
        {photo ? <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.pos, objectFit: photo.fit }} loading="lazy" decoding="async" /> : null}
        <h2 id={`${id}-title`} className="jd-display">{LINES[service.id] || service.name}</h2>
      </figure>
      <div className="svs-session-body">
        <div className="svs-session-lede">
          <p>{service.description}</p>
          {venue?.address ? (
            <address>
              <span>{venue.name}, {venue.address}</span>
              {mapsUrl ? <a className="jd-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">Directions</a> : null}
            </address>
          ) : null}
        </div>
        {service.federations?.length ? (
          <p className="svs-session-feds">For any federation: {service.federations.join(', ')}.</p>
        ) : null}
      </div>
      {includes.length ? (
        <div className="svs-session-includes">
          {includes.map((item) => (
            <div key={item.title} className="svs-session-include">
              <h3 className="jd-display">{sentence(item.title)}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}
