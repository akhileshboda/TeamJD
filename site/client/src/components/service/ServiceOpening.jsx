import { Fragment, useLayoutEffect, useRef } from 'react'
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
// and the name lifts away as act 2 slides up over it (service-detail.css).
export default function ServiceOpening({ service, services, step, tones, startId }) {
  const media = useMedia()
  const chosen = spotPhoto(media, service, 'banner')
  // Online and prep outcomes belong in their proof wall, once. A chosen CMS photo still works.
  const photo = chosen?.replaced || !['online-coaching', 'competition-prep'].includes(service.id) ? chosen : null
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
      className={`act svd-open-act ${roomOf(tones.open)}${photo ? ' has-photo' : ''}${photo?.fit === 'contain' ? ' has-whole-photo' : ''}`}
      data-act
      data-stage="none"
      data-span="1.5"
      data-tone={toneOf(tones.open)}
      style={{ '--act-bg': tones.open, '--next-bg': tones.inside }}
      data-cms-section="card"
      aria-labelledby="svd-title"
    >
      <div className="stage svd-open">
        <nav className="svd-path" aria-label="Services" ref={pathRef}>
          <Link className="svd-path-all" to="/services"><span aria-hidden="true" className="jd-arrow jd-arrow--back" />All services</Link>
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
          <figure className={`svd-open-pic${photo.fit === 'contain' ? ' is-whole-photo' : ''}`} data-cms-section={photo.slotId}>
            <Framed
              src={photo.src}
              alt={photo.alt}
              loading="eager"
              style={{ ...(framedImageStyle(photo) || { objectPosition: photo.pos }), objectFit: photo.fit }}
            />
          </figure>
        ) : null}

        <h1 id="svd-title" className={`jd-display svd-open-name svd-open-name--${lines.length}`} data-fit>
          {/* the space keeps the name one phrase for screen readers; the lines are blocks, so it never shows */}
          {lines.map((line, i) => <Fragment key={line}>{i ? ' ' : null}<span>{line}</span></Fragment>)}
        </h1>

      </div>
    </section>
  )
}
