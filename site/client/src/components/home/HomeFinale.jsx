import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FindYourFitLink from '../FindYourFitLink'
import Framed from './Framed'
import { pickResults, STRIP_COUNT } from './HomeResults'
import { useAssets } from '../../hooks/useAssets'
import { useSettings } from '../../hooks/useSettings'
import { gates } from '../../kit/gates.js'

const LOGO_FALLBACK = '/assets/branding/team-jd-logo.png'

const SERVICE_LINKS = [
  ['Online Coaching', '/services/online-coaching'],
  ['Personal Training', '/services/personal-training'],
  ['Posing', '/services/posing-only'],
  ['Competition Preparation', '/services/competition-preparation'],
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

// The close: the hero's frame returns between the words of the one action, cycling through
// everyday clients, over a faint "In your corner." Then a plain footer with the links and socials.
// On Home this replaces the shared footer (Layout.jsx).
export default function HomeFinale({ results = [] }) {
  const { contact } = useSettings()
  const resolveAsset = useAssets()
  const rootRef = useRef(null)
  const [shot, setShot] = useState(0)
  const year = new Date().getFullYear()
  const photos = pickResults(results).slice(STRIP_COUNT, STRIP_COUNT + 3).map((r) => ({ src: resolveAsset(r.src), key: r.id }))
  const count = Math.max(photos.length, 1)

  // One living element: the frame steps to the next client every few seconds while it is on screen.
  useEffect(() => {
    const root = rootRef.current
    if (!root || gates.reduced) return undefined
    let timer = 0
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = setInterval(() => setShot((s) => (s + 1) % count), 2400)
    }, { threshold: 0.3 })
    io.observe(root)
    return () => { io.disconnect(); clearInterval(timer) }
  }, [count])

  return (
    <footer className="home-fin" data-tone="dark" role="contentinfo" ref={rootRef}>
      <div className="home-fin-stage">
        <p className="home-fin-word" data-fit aria-hidden="true">In your corner<span>.</span></p>
        <p className="home-fin-line">Start with a free 15‑minute call.</p>
        <FindYourFitLink className="home-fin-action" data-cta onPointerEnter={() => setShot((s) => (s + 1) % count)}>
          <span className="w">Find your</span>
          <span className="home-fin-frame" aria-hidden="true">
            {photos.map((photo, index) => (
              <Framed key={photo.key} className={`home-fin-shot${index === shot % count ? ' is-on' : ''}`} src={photo.src} />
            ))}
          </span>
          <span className="w fit">fit<span className="home-fin-arrow" aria-hidden="true" /></span>
        </FindYourFitLink>
      </div>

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
              onError={(e) => { if (e.currentTarget.getAttribute('src') !== LOGO_FALLBACK) e.currentTarget.setAttribute('src', LOGO_FALLBACK) }}
            />
          </Link>
          <p>Coaching in person at Form First, Thebarton, and online.</p>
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
        </div>
      </div>

      <div className="home-fin-legal">
        <span>Photos of Jake and his clients are real.</span>
        <span>&copy; {year} Jake Dedert, Team JD, Adelaide &middot; <Link to="/privacy">Privacy</Link> &middot; <Link to="/admin">Admin</Link></span>
      </div>
    </footer>
  )
}
