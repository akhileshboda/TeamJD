import Framed from '../home/Framed'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
import { roomOf, toneOf } from './path'
import { GALLERY, spotPhoto } from './photos'

const imgStyle = (photo) => framedImageStyle(photo) || (photo.pos ? { objectPosition: photo.pos } : undefined)

// Act 2 (SERVICE-DETAIL-BRIEF.md): what the service is actually like, a session, a week, a posing
// session or show day, told only from the CMS (description, what's included, what to expect). Posing
// and competition prep carry their stage photos: one beside the story, three in a row under it.
// Personal training and online coaching are type-led until Jake adds a photo to the spot.
export default function ServiceInside({ service, step, tone }) {
  const media = useMedia()
  const photo = spotPhoto(media, service, 'body')
  const row = GALLERY.map((key) => spotPhoto(media, service, key)).filter(Boolean)
  const includes = (service.includes || []).filter((item) => item.title)
  const expectations = (service.expectations || []).filter(Boolean)
  return (
    <section
      className={`svd-inside ${roomOf(tone)}${photo ? ' has-photo' : ''}`}
      data-tone={toneOf(tone)}
      style={{ '--act-bg': tone }}
      aria-labelledby="svd-inside-title"
    >
      <h2 id="svd-inside-title" className="jd-display svd-inside-title">{step.inside}</h2>

      {/* The story block: the photo (or the lead) holds beside the list only inside it, never over the row below. */}
      <div className="svd-inside-story">
      {photo ? (
        <figure className="svd-inside-pic" data-cms-section={photo.slotId}>
          <Framed src={photo.src} alt={photo.alt} style={imgStyle(photo)} />
        </figure>
      ) : null}
      {service.description ? (
        <p className="svd-inside-lead" data-cms-section="about">{service.description}</p>
      ) : null}

      {includes.length ? (
        <ul className="svd-inside-list" data-cms-section="included" data-reveal>
          {includes.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              {item.description ? <p>{item.description}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
      </div>

      {row.length ? (
        // A row you swipe on phones, so it takes keyboard focus there too (arrow keys scroll it).
        <div className={`svd-inside-row svd-inside-row--${row.length}`} role="group" aria-label={`${service.name} photos`} tabIndex={0}>
          {row.map((pic) => (
            <figure key={pic.slotId} data-cms-section={pic.slotId}>
              <Framed src={pic.src} alt={pic.alt} style={imgStyle(pic)} />
            </figure>
          ))}
        </div>
      ) : null}

      {service.expectation_title || expectations.length ? (
        <div className="svd-inside-deal" data-cms-section="expect">
          {service.expectation_title ? <p className="jd-display svd-inside-deal-line">{service.expectation_title}</p> : null}
          <div>
            {service.expectation_lede ? <p className="svd-inside-deal-lede">{service.expectation_lede}</p> : null}
            {expectations.length ? (
              <ul className="svd-inside-deal-list">
                {expectations.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}
