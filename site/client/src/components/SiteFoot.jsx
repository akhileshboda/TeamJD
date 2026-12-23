import { Link } from 'react-router-dom'
import FindYourFitLink from './FindYourFitLink'
import { useAssets } from '../hooks/useAssets'
import { useSettings } from '../hooks/useSettings'

const LOGO_FALLBACK = '/assets/branding/team-jd-logo.png'

function restoreLocalLogo(event) {
  if (event.currentTarget.getAttribute('src') !== LOGO_FALLBACK) event.currentTarget.setAttribute('src', LOGO_FALLBACK)
}

const SERVICE_LINKS = [
  ['Online coaching', '/services/online-coaching'],
  ['Personal training', '/services/personal-training'],
  ['Posing', '/services/posing-only'],
  ['Competition prep', '/services/competition-preparation'],
]

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1z" />
    </svg>
  )
}

// The links, socials and legal line every page ends on. Home sets it under its finale; every
// other page gets it from Footer.jsx. Styles: .home-fin-foot in styles/home.css.
export default function SiteFoot() {
  const { contact } = useSettings()
  const resolveAsset = useAssets()
  const year = new Date().getFullYear()
  return (
    <>
    <div className="home-fin-foot">
      <div className="home-fin-brand">
        <Link to="/" className="home-fin-logo" aria-label="Team JD home">
          <img
            src={resolveAsset('/api/assets/logo', LOGO_FALLBACK)}
            alt=""
            width="1017"
            height="469"
            loading="lazy"
            decoding="async"
            onError={restoreLocalLogo}
          />
        </Link>
        <div className="home-fin-social">
          {contact.instagramUrl ? (
            <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Team JD on Instagram"><InstagramIcon /></a>
          ) : null}
          {contact.facebookUrl ? (
            <a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Team JD on Facebook"><FacebookIcon /></a>
          ) : null}
        </div>
      </div>
      <nav className="home-fin-col" aria-label="Site">
        <p>Explore</p>
        <Link to="/about">About Jake</Link>
        <Link to="/results">Results</Link>
        <Link to="/services">Services</Link>
        <Link to="/contact">Contact</Link>
      </nav>
      <nav className="home-fin-col" aria-label="Coaching">
        <p>Coaching</p>
        {SERVICE_LINKS.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
      </nav>
      <div className="home-fin-col">
        <p>Start here</p>
        <FindYourFitLink>Find Your Fit</FindYourFitLink>
        <Link to="/contact">Send a message</Link>
        {/* the site's small print, as its own group under the column rather than in the copyright line */}
        <div className="home-fin-sub">
          <Link to="/privacy">Privacy</Link>
          <Link to="/admin">Admin</Link>
        </div>
      </div>
    </div>

    <div className="home-fin-legal">
      <span>&copy; {year} Jake Dedert, Team JD, Adelaide</span>
    </div>
    </>
  )
}
