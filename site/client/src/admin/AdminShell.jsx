import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './components/AdminIcon'
import PendingChanges from './components/PendingChanges'
import { ToastProvider } from './components/Toasts'
import { CONTENT_CHANGED_EVENT, getOverview } from './api'
import { EditorBarContext } from './editorBar'
import { sectionForPath } from './sections'

// The approved shell (docs/redesign/CMS-SPEC.md, approved/cms-home.html):
// desktop, a floating graphite sidebar; tablet (761 to 1024px), the same sidebar as an
// icon rail; phones, a floating capsule bar whose menu opens a ring of round frosted
// cells with Home fixed in the centre. The phone bar also links to updates.

const LOGO_FALLBACK = '/assets/branding/team-jd-logo.png'
const RAIL_KEY = 'jd-admin-sidebar'
const PHONE = '(max-width: 760px)'
const TABLET = '(max-width: 1024px)'

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false)
  useEffect(() => {
    const list = window.matchMedia?.(query)
    if (!list) return undefined
    const onChange = () => setMatches(list.matches)
    onChange()
    list.addEventListener?.('change', onChange)
    return () => list.removeEventListener?.('change', onChange)
  }, [query])
  return matches
}

// On a laptop the sidebar can fold to the tablet's icon rail, to give an editor and its
// preview more room. The choice is remembered.
function savedRail() {
  try {
    return localStorage.getItem(RAIL_KEY) === 'rail'
  } catch {
    return false
  }
}

// Counts for the navigation, read live and refreshed after every save.
function useSummary() {
  const [summary, setSummary] = useState(null)
  const refresh = useCallback(() => getOverview().then(setSummary).catch(() => {}), [])
  useEffect(() => {
    refresh()
    window.addEventListener(CONTENT_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(CONTENT_CHANGED_EVENT, refresh)
  }, [refresh])
  return summary
}

function Logo({ className }) {
  return (
    <img
      className={className}
      src="/api/assets/logo"
      alt="Team JD"
      width="118"
      height="54"
      onError={(event) => { if (!event.currentTarget.src.endsWith(LOGO_FALLBACK)) event.currentTarget.src = LOGO_FALLBACK }}
    />
  )
}

const count = (value) => (typeof value === 'number' ? value : null)

// The sections as the sidebar and the phone menu list them.
function navItems(summary) {
  const services = summary?.services || []
  return [
    { id: 'home', to: '/admin', label: 'Home', icon: 'home', end: true },
    { id: 'results', to: '/admin/results', label: 'Results', icon: 'trophy', count: count(summary?.results?.length) },
    {
      id: 'services',
      to: '/admin/services',
      label: 'Services',
      icon: 'tag',
      count: summary ? services.length : null,
      gap: services.some((service) => service.live === 0),
    },
    { id: 'faqs', to: '/admin/faqs', label: 'Questions', icon: 'question', count: count(summary?.faqs) },
    { id: 'pages', to: '/admin/pages', label: 'Photos', icon: 'image', also: ['media'] },
    { id: 'numbers', to: '/admin/numbers', label: 'Site numbers', short: 'Numbers', icon: 'chart' },
  ]
}

const FOOT = [
  { id: 'changelog', to: '/admin/changelog', label: 'What’s new', icon: 'bell' },
  { id: 'settings', to: '/admin/settings', label: 'Settings', icon: 'sliders' },
]

function isCurrent(item, current) {
  return item.id === current || (item.also || []).includes(current)
}

function Sidebar({ items, current, email, onSignOut, rail, inert, onToggleRail }) {
  const link = (item) => (
    <NavLink
      to={item.to}
      end={item.end}
      className={`jd-side-link${isCurrent(item, current) ? ' is-on' : ''}`}
      aria-current={isCurrent(item, current) ? 'page' : undefined}
      title={rail ? item.label : undefined}
      aria-label={rail && item.gap ? `${item.label}, a service page has no results` : undefined}
    >
      <Icon name={item.icon} size={18} />
      <span className="jd-side-label">{item.label}</span>
      {item.count !== null && item.count !== undefined && <b className="jd-side-count">{item.count}</b>}
      {rail && item.gap && <i className="jd-side-dot" aria-hidden="true" />}
    </NavLink>
  )
  return (
    <aside className="jd-side" aria-label="Dashboard navigation" inert={inert ? '' : undefined}>
      <Link className="jd-side-logo" to="/admin" aria-label="Team JD dashboard home"><Logo /></Link>
      <nav aria-label="Dashboard">
        <ul className="jd-side-list">
          {items.map((item) => <li key={item.id}>{link(item)}</li>)}
        </ul>
      </nav>
      <div className="jd-side-foot">
        {FOOT.map((item) => <div key={item.id}>{link(item)}</div>)}
        <a className="jd-side-site" href="/" target="_blank" rel="noreferrer" title={rail ? 'View the site' : undefined}>
          <span className="jd-side-label">View the site</span>
          <Icon name="external" size={16} />
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
        <div className="jd-side-me">
          <span className="jd-side-avatar" aria-hidden="true">{(email || '?').slice(0, 1).toUpperCase()}</span>
          <span className="jd-side-me-text">
            <span className="jd-side-email" title={email}>{email}</span>
            <button type="button" className="jd-side-signout" onClick={onSignOut} title={rail ? 'Sign out' : undefined}>
              {rail && <Icon name="logOut" size={16} />}
              <span className="jd-side-label">Sign out</span>
            </button>
          </span>
          {onToggleRail && (
            <button
              type="button"
              className="jd-side-fold"
              onClick={onToggleRail}
              aria-label={rail ? 'Expand menu' : 'Collapse menu'}
              title={rail ? 'Expand menu' : 'Collapse menu'}
            >
              <Icon name="sidebar" size={18} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

// Ring positions, in degrees from three o'clock, for the six sections around Home.
const RING = { results: 240, services: 300, faqs: 180, pages: 0, numbers: 120, settings: 60 }

function PhoneMenu({ items, current, onClose, onSignOut, menuRef }) {
  const cells = [...items.filter((item) => item.id !== 'home'), FOOT[1]]
  const home = items[0]
  return (
    <div className="jd-ring-layer" role="dialog" aria-modal="true" aria-label="Menu" ref={menuRef}>
      {/* Pointer only: the menu button (now an X), Escape and this backdrop all close it. */}
      <button type="button" className="jd-ring-backdrop" aria-hidden="true" tabIndex={-1} onClick={onClose} />
      <div className="jd-ring-wrap">
        <nav className="jd-ring" aria-label="Dashboard">
          {cells.map((item, index) => (
            <Link
              key={item.id}
              to={item.to}
              className={`jd-ring-cell${isCurrent(item, current) ? ' is-on' : ''}`}
              style={{ '--a': `${RING[item.id]}deg`, '--i': index }}
              aria-current={isCurrent(item, current) ? 'page' : undefined}
              onClick={onClose}
            >
              <Icon name={item.icon} />
              <b>{item.short || item.label}</b>
              {!item.gap && item.count !== null && item.count !== undefined && <em aria-label={`${item.count} on the site`}>{item.count}</em>}
              {item.gap && <i aria-label="A service page has no results" role="img" />}
            </Link>
          ))}
          <Link
            to={home.to}
            className={`jd-ring-cell jd-ring-home${current === 'home' ? ' is-on' : ''}`}
            style={{ '--i': cells.length }}
            aria-current={current === 'home' ? 'page' : undefined}
            onClick={onClose}
          >
            <Icon name="home" />
            <b>Home</b>
          </Link>
        </nav>
        <p className="jd-ring-links">
          <a href="/" target="_blank" rel="noreferrer">View the site<Icon name="external" size={16} /><span className="visually-hidden"> (opens in a new tab)</span></a>
          <button type="button" onClick={onSignOut}>Sign out</button>
        </p>
      </div>
    </div>
  )
}

export default function AdminShell({ email, onSignOut, inert, children }) {
  const { pathname } = useLocation()
  const phone = useMedia(PHONE)
  const tablet = useMedia(TABLET) && !phone
  const [folded, setFolded] = useState(savedRail)
  const rail = tablet || (!phone && folded)
  const toggleRail = () => {
    setFolded(!folded)
    try {
      localStorage.setItem(RAIL_KEY, folded ? 'full' : 'rail')
    } catch {
      // Not remembered; it still applies for this visit.
    }
  }
  const [menuOpen, setMenuOpen] = useState(false)
  const [editorBar, setEditorBar] = useState(null)
  const menuButtonRef = useRef(null)
  const menuRef = useRef(null)
  const summary = useSummary()
  const section = sectionForPath(pathname)
  const current = section?.navParent || section?.id || null
  const items = navItems(summary)

  useEffect(() => setMenuOpen(false), [pathname])
  useEffect(() => { if (!phone) setMenuOpen(false) }, [phone])

  useEffect(() => {
    if (!menuOpen) return undefined
    menuRef.current?.querySelector('.jd-ring-cell.is-on, .jd-ring-cell')?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      } else if (event.key === 'Tab') {
        const stops = [
          ...menuRef.current.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"])'),
          menuButtonRef.current,
        ].filter(Boolean)
        const index = stops.indexOf(document.activeElement)
        const next = index + (event.shiftKey ? -1 : 1)
        event.preventDefault()
        stops[(next + stops.length) % stops.length]?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.classList.add('jd-menu-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('jd-menu-open')
    }
  }, [menuOpen])

  const closeMenu = () => {
    setMenuOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <div className={`jd-admin-shell${rail ? ' is-rail' : ''}${phone ? ' is-phone' : ''}${menuOpen ? ' is-menu-open' : ''}`} inert={inert ? '' : undefined}>
      <a className="jd-admin-skip" href="#jd-admin-main">Skip to content</a>

      {!phone && <Sidebar items={items} current={current} email={email} onSignOut={onSignOut} rail={rail} onToggleRail={tablet ? null : toggleRail} />}

      <ToastProvider>
        <div className="jd-admin-frame" inert={menuOpen ? '' : undefined}>
          <div className="jd-admin-toolbar"><PendingChanges /></div>
          <main id="jd-admin-main" className="jd-admin-main" tabIndex={-1}>
            <EditorBarContext.Provider value={setEditorBar}>
              {children}
            </EditorBarContext.Provider>
          </main>
        </div>

        {phone && (
          <>
            {menuOpen && <PhoneMenu items={items} current={current} onClose={closeMenu} onSignOut={onSignOut} menuRef={menuRef} />}
            <div className={`jd-mbar${editorBar && !menuOpen ? ' is-editor' : ''}${editorBar?.wide && !menuOpen ? ' is-wide' : ''}`}>
              {editorBar?.wide && !menuOpen ? (
                <button type="button" className="jd-mbar-publish jd-mbar-wide" disabled={editorBar.disabled} onClick={editorBar.onAction}>
                  {editorBar.action}
                </button>
              ) : (
              <>
              <button
                ref={menuButtonRef}
                type="button"
                className="jd-mbar-button"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
              >
                <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
              </button>
              {editorBar && !menuOpen ? (
                <>
                  <p className="jd-mbar-status" role="status">{editorBar.status}</p>
                  <button
                    type="button"
                    className="jd-mbar-publish"
                    disabled={editorBar.disabled || editorBar.busy}
                    onClick={editorBar.onAction}
                  >
                    {editorBar.action}
                  </button>
                </>
              ) : (
                <>
                  <Link className="jd-mbar-logo" to="/admin" aria-label="Team JD dashboard home"><Logo /></Link>
                  <div className="jd-mbar-actions" inert={menuOpen ? '' : undefined}>
                    <Link className="jd-mbar-button" to="/admin/changelog" aria-label="What’s new"><Icon name="bell" size={18} /></Link>
                    <Link className="jd-mbar-add" to="/admin/results" state={{ create: true }} aria-label="Add a result">
                      <Icon name="plus" size={22} />
                    </Link>
                  </div>
                </>
              )}
              </>
              )}
            </div>
          </>
        )}
      </ToastProvider>
    </div>
  )
}
