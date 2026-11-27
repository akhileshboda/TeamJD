import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Framed from '../home/Framed'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
import { PATH, roomOf, toneOf } from './path'
import { spotPhoto } from './photos'

// Another room on the path, by its CMS slug. A hidden service stays named but unlinked.
function PathLink({ services, id, children }) {
  const slug = services.find((s) => s.id === id)?.slug
  return slug ? <Link to={`/services/${slug}`}>{children}</Link> : <span>{children}</span>
}

// The name on two lines when it has two words ("Personal / training."), so it can be set huge.
function nameLines(name) {
  const words = String(name).trim().split(/\s+/)
  if (words.length < 2) return [`${words[0]}.`]
  const [first, ...rest] = words
  return [first, `${rest.join(' ').toLowerCase()}.`]
}

// Act 1 (SERVICE-DETAIL-BRIEF.md): the room this service lives in on the path, in its Services-page
// tone. The service name is huge on the bottom edge; its real photo sits top right, or the act is
// type-only where no free photo exists. The four rooms are named along the top, so the pages read as
// one path. It is a kit act (kit/acts.js): as you scroll, the next act's tone rises from the floor
// (--e in service-detail.css) and the name lifts away under it.
export default function ServiceOpening({ service, services, step, tones, startId }) {
  const media = useMedia()
  const photo = spotPhoto(media, service, 'banner')
  const lines = nameLines(service.name)
  // On phones the path is a row you swipe: start it with this room in view, not off the right edge.
  const pathRef = useRef(null)
  useLayoutEffect(() => {
    const row = pathRef.current
    const here = row?.querySelector('.is-here')
    if (!row || !here || row.scrollWidth <= row.clientWidth) return
    row.scrollLeft = Math.max(0, here.offsetLeft + here.offsetWidth - row.clientWidth + 20)
  }, [step.id])
  return (
    <section
      className={`act svd-open-act ${roomOf(tones.open)}${photo ? ' has-photo' : ''}`}
      data-act
      data-stage="none"
      data-span="1.5"
      data-tone={toneOf(tones.open)}
      style={{ '--act-bg': tones.open, '--next-bg': tones.inside }}
      data-cms-section="card"
      aria-labelledby="svd-title"
    >
      <div className="stage svd-open">
        <nav className="svd-path" aria-label="The four services" ref={pathRef}>
          <ol>
            {PATH.map((room) => (
              <li key={room.id} className={room.id === step.id ? 'is-here' : undefined}>
                {room.id === step.id
                  ? <span aria-current="page">{room.short}</span>
                  : <PathLink services={services} id={room.id}>{room.short}</PathLink>}
              </li>
            ))}
          </ol>
        </nav>

        <div className="svd-open-copy">
          {service.tagline ? <p className="svd-open-line jd-display">{service.tagline}</p> : null}
          <a className="jd-link svd-open-jump" href={`#${startId}`}>How it starts</a>
        </div>

        {photo ? (
          <figure className="svd-open-pic" data-cms-section={photo.slotId}>
            <Framed
              src={photo.src}
              alt={photo.alt}
              loading="eager"
              style={framedImageStyle(photo) || (photo.pos ? { objectPosition: photo.pos } : undefined)}
            />
          </figure>
        ) : null}

        <h1 id="svd-title" className={`jd-display svd-open-name svd-open-name--${lines.length}`} data-fit>
          {lines.map((line) => <span key={line}>{line}</span>)}
        </h1>

        <span className="svd-open-rise" aria-hidden="true" />
      </div>
    </section>
  )
}
