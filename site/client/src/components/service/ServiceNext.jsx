import { Link } from 'react-router-dom'
import { ICE, PATH, roomOf, toneOf } from './path'

// The next room on the path, by its CMS slug, and the tone it opens in. Competition prep is the end
// of the path, so it hands back to the Services page, which starts on ice.
export function nextRoom(service, services) {
  const at = PATH.findIndex((room) => room.id === service.id)
  for (const room of PATH.slice(at + 1)) {
    const next = services.find((s) => s.id === room.id)
    if (next) return { to: `/services/${next.slug}`, lead: 'Next on the path', name: room.short, tone: room.tones[0] }
  }
  return { to: '/services', lead: 'The whole path', name: 'All four services', tone: ICE }
}

// The close: a type-only band in the next room's own tone, its name at the scale this page opened
// with, so each page ends where the next one starts.
export default function ServiceNext({ service, services }) {
  const next = nextRoom(service, services)
  // The arrow stays with the last word when the name wraps.
  const words = next.name.split(' ')
  const last = words.pop()
  return (
    <section className={`svd-next ${roomOf(next.tone)}`} data-tone={toneOf(next.tone)} style={{ '--act-bg': next.tone }} aria-label={next.lead}>
      <Link to={next.to} className="svd-next-link">
        <span className="sr-only">{next.lead}: </span>
        <b className="jd-display">
          {words.length ? `${words.join(' ')} ` : ''}
          <span className="svd-next-last">{last}<i aria-hidden="true" /></span>
        </b>
      </Link>
    </section>
  )
}
