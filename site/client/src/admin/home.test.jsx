import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from './pages/Home'
import { ToastProvider } from './components/Toasts'

const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

const RESULTS = [
  { id: 'ig-maxine', client: 'Maxine, Miss Bikini State Champion', serviceId: 'competition-prep', service: 'Competition Preparation', hasWords: true, image: '/maxine.webp' },
  { id: 'ig-ben', client: 'Ben, Men’s Physique U23 winner', serviceId: 'competition-prep', service: 'Competition Preparation', hasWords: false, image: '/ben.webp' },
  { id: 'ig-brooke', client: 'Brooke, five weeks in', serviceId: 'online-coaching', service: 'Online Coaching', hasWords: false, image: null },
]
const SERVICES = [
  { id: 'competition-prep', name: 'Competition Preparation', slug: 'competition-prep', federations: [], included: 6, live: 2, withWords: 1 },
  { id: 'online-coaching', name: 'Online Coaching', slug: 'online-coaching', federations: [], included: 5, live: 1, withWords: 0 },
  { id: 'posing-only', name: 'Posing', slug: 'posing-only', federations: ['IFBB', 'ICN'], included: 3, live: 0, withWords: 0 },
]
const STATS = {
  current: { visits: 421, pageViews: 900 },
  previous: { visits: 884, pageViews: 1700 },
  sources: [{ source: 'Instagram', count: 192 }, { source: 'Direct', count: 104 }, { source: 'Google', count: 60 }, { source: 'Facebook', count: 9 }, { source: 'Other', count: 3 }],
  topPages: [],
  daily: [],
  enquiries: { current: 3, previous: 5, since: '2025-01-01' },
}

function stub({ requests = [], results = RESULTS, services = SERVICES, stats = STATS, faqs = 8 } = {}) {
  vi.stubGlobal('fetch', vi.fn((url) => {
    if (url === '/api/admin/requests') return json({ items: requests })
    if (url === '/api/admin/placements') return json({ slots: [
      { id: 'home.hero', page: 'Home', pagePath: '/' },
      { id: 'about.portrait', page: 'About', pagePath: '/about' },
    ] })
    if (url === '/api/admin/gaps') return json({ gaps: [], results, services, faqs })
    if (url.startsWith('/api/admin/stats')) return stats ? json(stats) : json({ error: 'down' }, 500)
    return json({}, 404)
  }))
}

const renderIt = () => render(<MemoryRouter><ToastProvider><Home /></ToastProvider></MemoryRouter>)

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Home, the site home', () => {
  it('leads with the live results and the first result, every number from the data', async () => {
    stub()
    renderIt()
    const lead = await screen.findByRole('region', { name: 'Results' })
    expect(within(lead).getByText('3')).toBeInTheDocument()
    expect(within(lead).getByText('client results live on the site')).toBeInTheDocument()
    expect(within(lead).getByText('First on the Results page: Maxine, Miss Bikini State Champion')).toBeInTheDocument()
    expect(within(lead).getByRole('link', { name: 'Add a result' })).toHaveAttribute('href', '/admin/results')
    expect(screen.queryByText(/Jake/)).not.toBeInTheDocument()
  })

  it('shows the last 30 days: visits, the top source and enquiries, each against the 30 days before', async () => {
    stub()
    renderIt()
    const nums = await screen.findByRole('region', { name: /Last 30 days/ })
    expect(within(nums).getByText('421')).toBeInTheDocument()
    expect(within(nums).getByText('884 in the 30 days before')).toBeInTheDocument()
    expect(within(nums).getByText('From Instagram')).toBeInTheDocument()
    expect(within(nums).getByText('Enquiries')).toBeInTheDocument()
    expect(within(nums).getByText('5 in the 30 days before')).toBeInTheDocument()
    // The bar's key names the top three sources and sums the rest.
    expect(within(nums).getByText('Others 12')).toBeInTheDocument()
  })

  it('says when enquiry counting began while there is nothing to compare yet', async () => {
    const since = new Date().toISOString().slice(0, 10)
    stub({ stats: { ...STATS, enquiries: { current: 0, previous: 0, since } } })
    renderIt()
    expect(await screen.findByText(/^Counted from /)).toBeInTheDocument()
  })

  it('gives each service page its photos, counts and gaps, outlined in salmon when it has no results', async () => {
    stub()
    renderIt()
    const comp = await screen.findByRole('region', { name: 'Competition Preparation' })
    expect(within(comp).getByText('Federations').nextSibling).toHaveTextContent('None listed')
    expect(within(comp).getByText('2 results · no federations listed')).toBeInTheDocument()
    expect(comp.querySelectorAll('img')).toHaveLength(2)
    const online = screen.getByRole('region', { name: 'Online Coaching' })
    expect(within(online).getByText('What’s included').nextSibling).toHaveTextContent('5 things')
    expect(within(online).getByText('+1')).toBeInTheDocument()
    const posing = screen.getByRole('region', { name: 'Posing' })
    expect(posing).toHaveClass('is-gap')
    expect(within(posing).getByRole('link', { name: 'Add the first result' })).toHaveAttribute('href', '/admin/results')
    expect(within(posing).getByText('Federations').nextSibling).toHaveTextContent('2 listed')
  })

  it('ends with the three link rows, read from live content', async () => {
    stub()
    renderIt()
    expect(await screen.findByRole('link', { name: /Questions people ask/ })).toHaveTextContent('8 on the site')
    expect(screen.getByRole('link', { name: /Photos on each page/ })).toHaveTextContent('Home, About')
    expect(screen.getByRole('link', { name: /Contact and booking links/ })).toHaveAttribute('href', '/admin/settings')
  })

  it('shows Akhil’s open requests only when there are some', async () => {
    stub({ requests: [{ id: 'r1', text: 'Confirm the posing price', answer: null }] })
    renderIt()
    expect(await screen.findByRole('region', { name: 'Akhil is asking' })).toBeInTheDocument()
    expect(screen.getByText('Confirm the posing price')).toBeInTheDocument()
    cleanup()
    stub()
    renderIt()
    await screen.findByRole('region', { name: 'Results' })
    expect(screen.queryByRole('region', { name: 'Akhil is asking' })).not.toBeInTheDocument()
  })

  it('keeps working when visit numbers are unavailable', async () => {
    stub({ stats: null })
    renderIt()
    expect(await screen.findByText('Visit numbers aren’t available right now.')).toBeInTheDocument()
  })
})
