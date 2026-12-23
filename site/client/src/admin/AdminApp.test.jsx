import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminApp from './AdminApp'
import { SIGNED_OUT_EVENT } from './api'
import { SECTIONS } from './sections'

vi.mock('./pages/Home', () => ({ default: () => <h1>Dashboard home</h1> }))

function json(body, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))
}

function renderAt(path, routes) {
  vi.stubGlobal('fetch', vi.fn((url, init = {}) => routes(url, init)))
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('dashboard sign-in', () => {
  // The maintenance and staging gates block /api/* until sign-in, so the sign-in
  // logo must be a static file, not /api/assets/logo.
  it('shows the logo from a static file that the gates never block', async () => {
    renderAt('/admin', (url) => (
      url === '/api/admin/auth/session' ? json({ signedIn: false, email: null }) : json({}, 404)
    ))
    const logo = await screen.findByAltText('Team JD')
    expect(logo.getAttribute('src')).toBe('/assets/branding/team-jd-logo.png')
  })

  it('asks for an email, then the code, then opens the dashboard', async () => {
    renderAt('/admin', (url, init) => {
      if (url === '/api/admin/auth/session') return json({ signedIn: false, email: null })
      if (url === '/api/admin/auth/code') return json({ ok: true })
      if (url === '/api/admin/auth/verify') {
        const body = JSON.parse(init.body)
        return body.code === '12345678' ? json({ email: body.email }) : json({ error: 'That code is not right.' }, 401)
      }
      return json({}, 404)
    })

    fireEvent.change(await screen.findByLabelText('Email'), { target: { value: 'jake@team-jd.com.au' } })
    fireEvent.click(screen.getByRole('button', { name: 'Email me a code' }))

    const code = await screen.findByLabelText('8-digit code')
    fireEvent.change(code, { target: { value: '99999999' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('That code is not right.')

    fireEvent.change(code, { target: { value: '12a345678' } })
    expect(code).toHaveValue('12345678')
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Dashboard home' })).toBeInTheDocument()
    expect(screen.getByText('jake@team-jd.com.au')).toBeInTheDocument()
  })
})

describe('session expiry', () => {
  it('asks to sign in again over the dashboard, keeping the page open underneath', async () => {
    renderAt('/admin', (url, init) => {
      if (url === '/api/admin/auth/session') return json({ signedIn: true, email: 'jake@team-jd.com.au' })
      if (url === '/api/admin/auth/code') return json({ ok: true })
      if (url === '/api/admin/auth/verify') return json({ email: JSON.parse(init.body).email })
      return json({}, 404)
    })
    const page = await screen.findByRole('heading', { name: 'Dashboard home' })

    window.dispatchEvent(new Event(SIGNED_OUT_EVENT))
    const dialog = await screen.findByRole('dialog', { name: 'Sign in to your dashboard' })
    expect(page).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Email')).toHaveValue('jake@team-jd.com.au')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Email me a code' }))
    fireEvent.change(await within(dialog).findByLabelText('8-digit code'), { target: { value: '12345678' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(page).toBeInTheDocument()
  })
})

describe('dashboard shell', () => {
  const signedIn = (url) => (url === '/api/admin/auth/session'
    ? json({ signedIn: true, email: 'akhil@example.com' })
    : json({}, 404))

  it('builds the sidebar in the approved order, with Home current', async () => {
    renderAt('/admin', signedIn)
    const nav = await screen.findByRole('navigation', { name: 'Dashboard' })
    const links = within(nav).getAllByRole('link').map((link) => link.textContent)
    expect(links).toEqual(['Home', 'Results', 'Services', 'Questions', 'Photos', 'Site numbers'])
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    const aside = screen.getByRole('complementary', { name: 'Dashboard navigation' })
    expect(within(aside).getByRole('link', { name: 'What’s new' })).toHaveAttribute('href', '/admin/changelog')
    expect(within(aside).getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/admin/settings')
  })

  it('shows live counts and keeps individual services out of the sidebar', async () => {
    renderAt('/admin', (url) => (url === '/api/admin/gaps'
      ? json({
        gaps: [],
        results: [{ id: 'a', client: 'A', serviceId: 'online', service: 'Online Coaching', hasWords: true, image: null }],
        services: [
          { id: 'online', name: 'Online Coaching', federations: [], included: 2, live: 1, withWords: 1 },
          { id: 'posing', name: 'Posing', federations: [], included: 1, live: 0, withWords: 0 },
        ],
        faqs: 7,
      })
      : signedIn(url)))
    const nav = await screen.findByRole('navigation', { name: 'Dashboard' })
    await waitFor(() => expect(within(nav).getByRole('link', { name: /Questions/ })).toHaveTextContent('Questions7'))
    expect(within(nav).getByRole('link', { name: /^Results/ })).toHaveTextContent('Results1')
    expect(within(nav).getByRole('link', { name: /^Services/ })).toHaveTextContent('Services2')
    expect(within(nav).getByRole('link', { name: /^Services/ })).toHaveAttribute('href', '/admin/services')
    expect(within(nav).queryByRole('link', { name: /Posing|Online Coaching/ })).not.toBeInTheDocument()
  })

  it('folds the sidebar to the icon rail and remembers it', async () => {
    renderAt('/admin', signedIn)
    fireEvent.click(await screen.findByRole('button', { name: 'Collapse menu' }))
    expect(document.querySelector('.jd-admin-shell')).toHaveClass('is-rail')
    expect(localStorage.getItem('jd-admin-sidebar')).toBe('rail')
    fireEvent.click(screen.getByRole('button', { name: 'Expand menu' }))
    expect(document.querySelector('.jd-admin-shell')).not.toHaveClass('is-rail')
    localStorage.removeItem('jd-admin-sidebar')
  })

  it('deep links open their section', async () => {
    renderAt('/admin/faqs', (url) => (url === '/api/admin/collections/faqs'
      ? json({ items: [] })
      : signedIn(url)))
    // The section is lazy-loaded; allow for a slow first import instead of the 1s default.
    expect(await screen.findByRole('heading', { name: 'Questions' }, { timeout: 12000 })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Dashboard' })
    expect(within(nav).getByRole('link', { name: 'Questions' })).toHaveAttribute('aria-current', 'page')
  }, 15000) // the lazy section import can be slow on a busy machine

  it('every section in the registry has a page', () => {
    expect(SECTIONS.every((section) => section.element)).toBe(true)
  })

  it('unknown dashboard paths offer a way home', async () => {
    renderAt('/admin/nope', signedIn)
    expect(await screen.findByRole('heading', { name: 'Nothing here' })).toBeInTheDocument()
  })

  it('returns to sign-in when the session expires mid-use', async () => {
    renderAt('/admin', signedIn)
    await screen.findByRole('heading', { name: 'Dashboard home' })
    window.dispatchEvent(new Event('jd-admin:signed-out'))
    await waitFor(() => expect(screen.getByText(/You were signed out/)).toBeInTheDocument())
  })

  describe('on a phone', () => {
    beforeEach(() => {
      vi.stubGlobal('matchMedia', (query) => ({
        matches: query === '(max-width: 760px)' || query === '(max-width: 1024px)',
        addEventListener() {},
        removeEventListener() {},
      }))
    })

    it('opens the ring menu with Home in the centre and closes it on Escape', async () => {
      renderAt('/admin', signedIn)
      const open = await screen.findByRole('button', { name: 'Open menu' })
      expect(screen.queryByRole('complementary', { name: 'Dashboard navigation' })).not.toBeInTheDocument()
      fireEvent.click(open)
      expect(open).toHaveAttribute('aria-expanded', 'true')
      const menu = screen.getByRole('dialog', { name: 'Menu' })
      const cells = within(menu).getAllByRole('link').map((link) => link.textContent)
      expect(cells).toEqual(['Results', 'Services', 'Questions', 'Photos', 'Numbers', 'Settings', 'Home', 'View the site (opens in a new tab)'])
      expect(within(menu).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
      expect(within(menu).getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(open).toHaveAttribute('aria-expanded', 'false')
      expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    })

    it('closes from the same button, now an X, and keeps focus on it', async () => {
      renderAt('/admin', signedIn)
      const open = await screen.findByRole('button', { name: 'Open menu' })
      fireEvent.click(open)
      // One labelled close control: the backdrop behind the cells is pointer-only.
      expect(screen.getAllByRole('button', { name: 'Close menu' })).toHaveLength(1)
      fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
      expect(open).toHaveAttribute('aria-expanded', 'false')
      expect(open).toHaveFocus()
    })

    it('has the bar’s Add a result and the What’s new bell', async () => {
      renderAt('/admin', signedIn)
      expect(await screen.findByRole('link', { name: 'Add a result' })).toHaveAttribute('href', '/admin/results')
      expect(screen.getByRole('link', { name: 'What’s new' })).toHaveAttribute('href', '/admin/changelog')
    })

    it('shows the bell on screens other than Home too', async () => {
      renderAt('/admin/nope', signedIn)
      await screen.findByRole('button', { name: 'Open menu' })
      expect(screen.getByRole('link', { name: 'What’s new' })).toHaveAttribute('href', '/admin/changelog')
    })
  })
})
