import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Results from './Results'

// Results (docs/redesign/RESULTS-BRIEF.md): the whole CMS library in two chapters, everyday then the
// stage, with a service filter and a story view.
const RESULTS = [
  { id: 'maxine', src: '/maxine.webp', caption: 'Maxine, Miss Bikini State Champion', name: 'Maxine won Miss Bikini', audience: 'competitor', category: 'competition', serviceId: 'competition-prep', location: 'Competition Preparation' },
  { id: 'krissy', src: '/krissy.webp', caption: 'Krissy, 7 new PBs', name: 'Krissy set seven PBs', audience: 'everyday', category: 'online', serviceId: 'online-coaching', location: 'Online Coaching' },
  { id: 'kg', src: '/kg.webp', caption: '67kg to 55kg', name: 'From 67kg to 55kg', audience: 'transformation', category: 'online', serviceId: 'online-coaching', location: 'Online Coaching' },
  { id: 'shari', src: '/shari.webp', caption: 'Shari, 2018 and 2020', name: 'Shari, two years apart', audience: 'transformation', category: 'competition', serviceId: 'competition-prep', location: 'Competition Preparation' },
  // saved before results named their service: the service comes from the category
  { id: 'sam', src: '/sam.webp', caption: 'Sam, posing gold', name: 'Sam won posing gold', category: 'posing', location: 'Posing' },
]
const SERVICES = [
  { id: 'online-coaching', slug: 'online-coaching', name: 'Online Coaching' },
  { id: 'competition-prep', slug: 'competition-preparation', name: 'Competition Preparation' },
  { id: 'posing-only', slug: 'posing-only', name: 'Posing' },
  { id: 'personal-training', name: 'Personal Training' },
]

const content = vi.hoisted(() => ({ results: null, services: null, preview: false }))

vi.mock('../hooks/useContent', () => ({
  useContent: (key) => ({ data: key === 'services' ? content.services : content.results, loading: false, error: null }),
  isPreviewWindow: () => content.preview,
}))

vi.mock('../hooks/useAssets', async (importOriginal) => ({
  ...(await importOriginal()),
  useAssets: () => (path) => path,
  useMedia: () => (slotId, src, alt) => ({ slotId, src, alt, replaced: false, ready: true }),
}))

// the motion kit needs a real browser (Lenis, scroll observers)
vi.mock('../hooks/useKit', () => ({ useKit: () => {} }))
vi.mock('../hooks/useNavTone', () => ({ useNavTone: () => {} }))

beforeEach(() => {
  content.results = RESULTS
  content.services = SERVICES
  content.preview = false
})

afterEach(() => cleanup())

function renderResults(path = '/results') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/results" element={<Results />} />
        <Route path="/services/:slug" element={<p>Service destination</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

const tileNames = (section) => within(section).getAllByRole('button', { name: /Open the story$/ })
  .map((tile) => tile.getAttribute('data-result-id'))
const everyday = () => screen.getByRole('region', { name: 'The everyday.' })
const stage = () => document.querySelector('.res-ch--stage')

describe('Results page', () => {
  it('opens on one line and a cue down to the library', () => {
    renderResults()
    expect(document.querySelector('.res-open-counts')).toBeNull()
    expect(screen.getByRole('link', { name: 'See them all' })).toHaveAttribute('href', '#everyday')
  })

  it('puts everyday and transformation results first and competitors on the stage', () => {
    renderResults()
    expect(tileNames(everyday())).toEqual(['krissy', 'kg', 'shari'])
    expect(tileNames(stage())).toEqual(['maxine', 'sam'])
    expect(screen.getByRole('heading', { name: 'Some of them end up on stage.' })).toBeInTheDocument()
  })

  it('shows the whole library with no service filter, even from an old filtered link', () => {
    renderResults('/results?service=competition-prep')
    expect(screen.queryByRole('group', { name: 'Show results by service' })).not.toBeInTheDocument()
    expect(tileNames(everyday())).toEqual(['krissy', 'kg', 'shari'])
    expect(tileNames(stage())).toEqual(['maxine', 'sam'])
  })

  it('opens a result story from a tile and returns focus to that tile on close', async () => {
    renderResults()
    const tile = screen.getByRole('button', { name: /^Krissy, ?7 new PBs\. Open the story$/ })
    fireEvent.click(tile)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Krissy set seven PBs' })).toBeInTheDocument()
    expect(screen.getByText('1 of 5')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close image viewer' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(tile).toHaveFocus())
  })

  it('steps through the story view in page order, everyday then the stage', () => {
    renderResults('/results?view=shari')
    expect(screen.getByText('3 of 5')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Next/ }))
    expect(screen.getByRole('heading', { name: 'Maxine won Miss Bikini' })).toBeInTheDocument()
  })

  it('keeps old library links working', () => {
    renderResults('/results?category=posing&page=3')
    expect(tileNames(stage())).toEqual(['maxine', 'sam'])
    cleanup()

    renderResults('/results?q=krissy')
    expect(screen.getByText(/Showing 1 result matching “krissy”/)).toBeInTheDocument()
    expect(tileNames(everyday())).toEqual(['krissy'])
    fireEvent.click(screen.getByRole('button', { name: 'Show every result' }))
    expect(tileNames(everyday())).toEqual(['krissy', 'kg', 'shari'])
  })

  it.each([
    ['maxine', 'Competition prep', '/services/competition-preparation'],
    ['krissy', 'Online coaching', '/services/online-coaching'],
    ['sam', 'Posing', '/services/posing-only'],
  ])('navigates from %s to its canonical service page', (id, name, path) => {
    renderResults(`/results?view=${id}`)
    const link = within(screen.getByRole('dialog')).getByRole('link', { name })
    expect(link).toHaveAttribute('href', path)
    fireEvent.click(link)
    expect(screen.getByText('Service destination')).toBeInTheDocument()
  })

  it('keeps the service label without a link when its service is unavailable', () => {
    content.services = SERVICES.filter((service) => service.id !== 'competition-prep')
    renderResults('/results?view=maxine')
    expect(within(screen.getByRole('dialog')).getByText('Competition prep')).toBeInTheDocument()
    expect(within(screen.getByRole('dialog')).queryByRole('link', { name: 'Competition prep' })).not.toBeInTheDocument()
  })

  it('opens a result straight from a ?view= link', () => {
    renderResults('/results?view=maxine')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('drops a ?view= link the library does not contain', () => {
    renderResults('/results?view=missing')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('in the dashboard preview, keeps a ?view= result the published library lacks until the draft arrives', () => {
    content.preview = true
    const view = render(
      <MemoryRouter initialEntries={['/results?view=brand-new&cmsPreview=1']}>
        <Routes><Route path="/results" element={<Results />} /></Routes>
      </MemoryRouter>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    content.results = [{ ...RESULTS[1], id: 'brand-new', name: 'Brand new result' }, ...RESULTS]
    view.rerender(
      <MemoryRouter initialEntries={['/results?view=brand-new&cmsPreview=1']}>
        <Routes><Route path="/results" element={<Results />} /></Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Brand new result' })).toBeInTheDocument()
  })
})
