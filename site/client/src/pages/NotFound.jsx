import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import { useNavTone } from '../hooks/useNavTone'
import { useSettings } from '../hooks/useSettings'
import '../styles/home.css'
import '../styles/legal.css'

// A link that leads nowhere, in the site's darkest register: the line at display scale, the way home and
// the site's main paths as rows (the nav carries the one button). The server answers unknown addresses with public/404.html, the same
// page without the app; this one shows when a visitor moves to a missing page inside the site.
export default function NotFound() {
  usePageMeta({ title: 'Page not found', noindex: true })
  const rootRef = useRef(null)
  const { contact } = useSettings()
  useNavTone(rootRef)
  return (
    <div className="jd-home" ref={rootRef}>
      <section className="lost" data-tone="dark" aria-labelledby="not-found-heading">
        <h1 id="not-found-heading" className="jd-display">This page missed <em>its set.</em></h1>
        <div className="lost-act">
          <p>The link may be old, or the address has a typo. Start again from the <Link className="jd-link" to="/">home page</Link>.</p>
          <ul className="lost-paths" aria-label="Main pages">
            <li><Link to="/services">Services<span aria-hidden="true" className="jd-arrow" /></Link></li>
            <li><Link to="/results">Results<span aria-hidden="true" className="jd-arrow" /></Link></li>
            <li><Link to="/contact">Contact Jake<span aria-hidden="true" className="jd-arrow" /></Link></li>
            {contact.instagramUrl ? (
              <li><a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram<span aria-hidden="true" className="jd-arrow" /></a></li>
            ) : null}
            {contact.facebookUrl ? (
              <li><a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook<span aria-hidden="true" className="jd-arrow" /></a></li>
            ) : null}
          </ul>
        </div>
      </section>
    </div>
  )
}
