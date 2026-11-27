import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import NeedsYou from './components/NeedsYou'
import { ToastProvider } from './components/Toasts'
import { groupByPage } from './pagesModel'

const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

const slot = (id, page, pagePath, extra = {}) => ({ id, page, pagePath, kind: 'image', label: id, record: null, draftAsset: null, liveAsset: null, ...extra })

function stub({ requests = [], pending = [], slots = [], lastChangeAt = '2026-11-20T03:00:00.000Z' } = {}) {
  const calls = []
  vi.stubGlobal('fetch', vi.fn((url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body && JSON.parse(init.body) })
    if (url.endsWith('/answer')) {
      requests = requests.map((item) => (url.includes(item.id) ? { ...item, answer: { kind: 'approved' } } : item))
      return json({})
    }
    if (url === '/api/admin/requests') return json({ items: requests, lastChangeAt })
    if (url === '/api/admin/pending') return json({ items: pending })
    if (url === '/api/admin/placements') return json({ slots })
    return json({}, 404)
  }))
  return calls
}

const renderIt = () => render(<MemoryRouter><ToastProvider><NeedsYou /></ToastProvider></MemoryRouter>)

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Needs you', () => {
  it('lists requests, unpublished drafts and pages still showing built-in photos, with one action each', async () => {
    stub({
      requests: [{ id: 'r1', text: 'Approve the About portrait', page: 'About', answer: null }, { id: 'r2', text: 'Old question', answer: { kind: 'note' } }],
      pending: [{ collection: 'faqs', id: '2', title: 'How does online coaching work?' }],
      slots: [
        slot('home.corner-1', 'Home', '/'),
        slot('home.corner-2', 'Home', '/', { liveAsset: { id: 'a' } }),
        slot('contact.reel', 'Contact', '/contact'),
      ],
    })
    renderIt()
    expect(await screen.findByText('Approve the About portrait')).toBeInTheDocument()
    expect(screen.queryByText('Old question')).not.toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Review/ })).toHaveAttribute('href', '/admin/faqs/2')
    const photos = within(screen.getByRole('region', { name: /built-in photo/ }))
    expect(photos.getByText('1 of 2 spots')).toBeInTheDocument()
    expect(photos.getAllByRole('link', { name: /Add photos/ })[0]).toHaveAttribute('href', '/admin/pages/home#home.corner-1')
  })

  it('answers a request with Approve in place', async () => {
    const calls = stub({ requests: [{ id: 'r1', text: 'Approve the About portrait', answer: null }] })
    renderIt()
    fireEvent.click(await screen.findByRole('button', { name: 'Approve' }))
    await waitFor(() => expect(screen.getByText(/Nothing waiting on you/)).toBeInTheDocument())
    expect(calls.find((call) => call.method === 'POST')).toMatchObject({ url: '/api/admin/requests/r1/answer', body: { kind: 'approved', note: '' } })
  })

  it('says when nothing is waiting, with the date of the last change', async () => {
    stub()
    renderIt()
    expect(await screen.findByText('Nothing waiting on you.')).toBeInTheDocument()
    expect(screen.getByText(/Last change 20 November 2026/)).toBeInTheDocument()
  })
})

describe('pages model', () => {
  it('puts pages in the site menu order with service pages after Services', () => {
    const pages = groupByPage([
      slot('contact.reel', 'Contact', '/contact'),
      slot('services.posing-only.hero', 'Posing', '/services/posing-only'),
      slot('about.jake-1', 'About', '/about'),
      slot('services-page.start', 'Services', '/services'),
      slot('home.corner-1', 'Home', '/'),
      slot('results.x', 'Results', '/results'),
    ])
    expect(pages.map((page) => page.name)).toEqual(['Home', 'About', 'Services', 'Posing', 'Results', 'Contact'])
  })
})
