import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { framedImageStyle, useAssets, useMedia } from '../hooks/useAssets'
import { useContent } from '../hooks/useContent'
import FindYourFitLink from './FindYourFitLink'
import { PATH } from './service/path'
import { spotPhoto } from './service/photos'
/* R2 logo-hover reframed to the same canvas/content box as R2 logo (no size jump on swap) */
import logoHoverNav from '../assets/logo-hover-nav.webp'
import '../styles/nav-glass.css'

const LOGO_FALLBACK = '/assets/branding/team-jd-logo.png'

function restoreLocalLogo(event) {
  if (event.currentTarget.getAttribute('src') !== LOGO_FALLBACK) {
    event.currentTarget.setAttribute('src', LOGO_FALLBACK)
  }
}

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services', hasDropdown: true },
  { to: '/results', label: 'Results' },
  { to: '/contact', label: 'Contact' },
]

const FALLBACK_SERVICES = [
  { id: 'competition-prep', name: 'Competition Preparation', slug: 'competition-preparation' },
  { id: 'online-coaching', name: 'Online Coaching', slug: 'online-coaching' },
  { id: 'personal-training', name: 'Personal Training', slug: 'personal-training' },
  { id: 'posing-only', name: 'Posing', slug: 'posing-only' },
]

export default function Nav() {
  const [isOpen, setIsOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)
  const servicesMenuId = useId()
  const servicesItemRef = useRef(null)
  const resolveAsset = useAssets()
  const media = useMedia()
  const shouldReduce = useReducedMotion()
  const location = useLocation()
  const { data: servicesData } = useContent('services')
  // The four services in the path's order (everyday first, the stage last), named as on each service
  // page's path bar. A service hidden in the CMS drops out.
  const services = PATH.map((step) => {
    const service = (servicesData || FALLBACK_SERVICES).find((s) => s.id === step.id)
    return service ? { ...service, label: step.short, tone: step.tones[0], where: step.where } : null
  }).filter(Boolean)

  // The service on the menu's stage: the one pointed at, otherwise the page you're on, otherwise the first.
  const [stageId, setStageId] = useState(null)
  const stage = services.find((s) => s.id === stageId)
    || services.find((s) => location.pathname === `/services/${s.slug}`)
    || services[0]
  useEffect(() => { if (!servicesOpen) setStageId(null) }, [servicesOpen])

  const isServicesRoute =
    location.pathname === '/services' || location.pathname.startsWith('/services/')

  useEffect(() => {
    setIsOpen(false)
    setServicesOpen(false)
    setMobileServicesOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!servicesOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setServicesOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [servicesOpen])

  const mobileVariants = shouldReduce
    ? {}
    : {
        initial: { height: 0, opacity: 0 },
        animate: { height: 'auto', opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: 0.25, ease: 'easeInOut' },
      }

  const closeMobile = () => {
    setIsOpen(false)
    setMobileServicesOpen(false)
  }

  return (
    <nav className="nav" role="navigation" aria-label="Main navigation">
      <div className="container nav-inner">
        <Link to="/" className="nav-logo" aria-label="Team JD — Home">
          <span className="nav-logo-stack">
            <img
              className="nav-logo-default"
              src={resolveAsset('/api/assets/logo', LOGO_FALLBACK)}
              alt="Team JD Jake Dedert"
              decoding="async"
              width="1847"
              height="851"
              onError={restoreLocalLogo}
            />
            <img
              className="nav-logo-alt"
              src={logoHoverNav}
              alt=""
              aria-hidden="true"
              decoding="async"
              width="1847"
              height="851"
            />
          </span>
        </Link>

        <ul className="nav-links" role="list">
          {NAV_LINKS.map(({ to, label, end, hasDropdown }) => {
            if (!hasDropdown) {
              return (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) => (isActive ? 'active' : '')}
                  >
                    {label}
                  </NavLink>
                </li>
              )
            }

            return (
              <li
                key={to}
                ref={servicesItemRef}
                className={`nav-item-dropdown${servicesOpen ? ' is-open' : ''}${isServicesRoute ? ' is-active' : ''}`}
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
                onFocus={() => setServicesOpen(true)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setServicesOpen(false)
                  }
                }}
              >
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `nav-dropdown-trigger${isActive || isServicesRoute ? ' active' : ''}`
                  }
                  aria-haspopup="true"
                  aria-expanded={servicesOpen}
                  aria-controls={servicesMenuId}
                >
                  {label}
                  <span className="nav-dropdown-chevron" aria-hidden="true" />
                </NavLink>

                <div
                  id={servicesMenuId}
                  className="nav-dropdown-panel"
                  role="region"
                  aria-label="Services menu"
                  hidden={!servicesOpen}
                >
                  {/* a stage (2026-11-29, after four rejected rounds of lists and cards): the whole panel is the
                      service's photo, its name set large over it, and an index of the four along the foot. Pointing
                      at a name changes the stage; the stage itself opens that service. */}
                  <div className="nav-stage" onMouseLeave={() => setStageId(null)}>
                    <div className="nav-stage-top">
                      <Link to="/services" className="nav-dropdown-footer">All services <span className="nav-dropdown-go" aria-hidden="true" /></Link>
                      <FindYourFitLink className="nav-menu-fit">Not sure which? <u>Find Your Fit</u></FindYourFitLink>
                    </div>
                    {services.map((service) => {
                      const pic = spotPhoto(media, service, 'banner')
                      return (
                        <span key={service.id} className={`nav-stage-pic${stage?.id === service.id ? ' is-on' : ''}`} aria-hidden="true">
                          {pic ? <img src={pic.src} alt="" loading="lazy" decoding="async" style={pic.replaced ? framedImageStyle(pic) : { objectFit: pic.fit, objectPosition: service.id === 'competition-prep' ? '50% 0%' : pic.pos }} /> : null}
                        </span>
                      )
                    })}
                    {stage ? (
                      <Link key={stage.id} to={`/services/${stage.slug}`} className="nav-stage-title" tabIndex={-1} aria-hidden="true">
                        <span className="nav-stage-name">{stage.label}</span>
                        <span className="nav-stage-where">{stage.where} <span className="nav-dropdown-go" /></span>
                      </Link>
                    ) : null}
                    <ul className="nav-stage-index" role="list">
                      {services.map((service) => {
                        const current = location.pathname === `/services/${service.slug}`
                        return (
                          <li key={service.id}>
                            <Link
                              to={`/services/${service.slug}`}
                              className={`${stage?.id === service.id ? 'is-on' : ''}${current ? ' is-current' : ''}`.trim() || undefined}
                              aria-current={current ? 'page' : undefined}
                              onMouseEnter={() => setStageId(service.id)}
                              onFocus={() => setStageId(service.id)}
                            >
                              {service.label}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="nav-cta">
          <FindYourFitLink className="nav-cta-btn" data-find-your-fit-focus-fallback>
            <NavCtaContent />
          </FindYourFitLink>
        </div>

        <button
          className={`nav-hamburger${isOpen ? ' open' : ''}`}
          data-find-your-fit-focus-fallback
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            className="nav-mobile"
            role="dialog"
            aria-label="Mobile navigation"
            {...mobileVariants}
          >
            {NAV_LINKS.map(({ to, label, hasDropdown }) => {
              if (!hasDropdown) {
                return (
                  <NavLink key={to} to={to} onClick={closeMobile}>
                    {label}
                  </NavLink>
                )
              }

              return (
                <div key={to} className="nav-mobile-services">
                  <div className="nav-mobile-services-row">
                    <NavLink
                      to={to}
                      className={isServicesRoute ? 'active' : undefined}
                      onClick={closeMobile}
                    >
                      {label}
                    </NavLink>
                    <button
                      type="button"
                      className={`nav-mobile-services-toggle${mobileServicesOpen ? ' is-open' : ''}`}
                      aria-expanded={mobileServicesOpen}
                      aria-controls={`${servicesMenuId}-mobile`}
                      aria-label={mobileServicesOpen ? 'Collapse services' : 'Expand services'}
                      onClick={() => setMobileServicesOpen((prev) => !prev)}
                    >
                      <span aria-hidden="true" />
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {mobileServicesOpen && (
                      <motion.div
                        id={`${servicesMenuId}-mobile`}
                        className="nav-mobile-services-panel"
                        initial={shouldReduce ? false : { height: 0, opacity: 0 }}
                        animate={shouldReduce ? undefined : { height: 'auto', opacity: 1 }}
                        exit={shouldReduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                      >
                        {services.map((service) => (
                          <Link
                            key={service.id || service.slug}
                            to={`/services/${service.slug}`}
                            onClick={closeMobile}
                            aria-current={location.pathname === `/services/${service.slug}` ? 'page' : undefined}
                          >
                            {service.label}
                          </Link>
                        ))}
                        <Link to="/services" onClick={closeMobile}>
                          All services
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
            <div className="mobile-cta">
              <FindYourFitLink className="nav-cta-btn nav-cta-btn--block" onClick={closeMobile}>
                <NavCtaContent />
              </FindYourFitLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

// A solid salmon pill with a bold label; hover fills cyan from the centre.
function NavCtaContent() {
  return <span className="nav-cta-label">Find Your Fit</span>
}
