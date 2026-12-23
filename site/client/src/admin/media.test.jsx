import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MediaPicker from './components/MediaPicker'
import PagesSection, { pageKeyOf } from './sections/PagesSection'
import { adminLinkFor } from './links'
import { ToastProvider } from './components/Toasts'

const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

const photo = { id: 'p1', kind: 'image', url: 'https://cdn/p1.webp', alt: 'Stage photo', originalName: 'stage.jpg', width: 2000, usage: [] }
const video = { id: 'v1', kind: 'video', url: 'https://cdn/v1.mp4', posterUrl: 'https://cdn/v1-poster.webp', alt: '', originalName: 'reel.mov', usage: [] }

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('media picker', () => {
  it('only offers files of the kind the spot needs, and hands back the choice', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ items: [photo, video] })))
    const onPick = vi.fn()
    render(<MediaPicker kind="image" title="Choose a photo" onPick={onPick} onClose={() => {}} />)

    const library = within(await screen.findByRole('group', { name: 'Library' }))
    const tiles = await library.findAllByRole('button')
    expect(tiles).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Use this photo' })).toBeDisabled()
    fireEvent.click(tiles[0])
    expect(tiles[0]).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Use this photo' }))
    expect(onPick).toHaveBeenCalledWith(photo)
  })
})

describe('pages', () => {
  const slots = [
    { id: 'about.portrait', page: 'About', pagePath: '/about', kind: 'image', label: 'Main portrait', hint: 'Portrait', minWidth: 2400,
      builtInUrl: 'https://cdn/jake.webp', record: { rev: 1, status: 'draft', draft: { assetId: 'p1', alt: 'Stage photo' }, published: null }, draftAsset: photo, liveAsset: null },
    { id: 'contact.reel', page: 'Contact', pagePath: '/contact', kind: 'video', label: 'Video reel', hint: 'Video', builtInUrl: null, record: null, draftAsset: null, liveAsset: null },
  ]

  it('lists pages with their unpublished changes, and opens one with its spots', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json({ slots })))
    render(
      <MemoryRouter initialEntries={['/admin/pages']}>
        <ToastProvider><Routes><Route path="/admin/pages/*" element={<PagesSection />} /></Routes></ToastProvider>
      </MemoryRouter>,
    )
    const about = await screen.findByRole('link', { name: /About/ })
    expect(within(about).getByText('1 unpublished')).toBeInTheDocument()
    fireEvent.click(about)

    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument()
    expect(screen.getByText(/2000 px wide, so it may look soft/)).toBeInTheDocument()
    expect(screen.getByText('1 unpublished change on this page.')).toBeInTheDocument()
    await waitFor(() => expect(document.querySelector('.jd-preview iframe')).toHaveAttribute('src', '/about?cmsPreview=1'))
  })
})

describe('page spots', () => {
  it('finishes a queued photo description save when leaving the editor', async () => {
    const record = { rev: 4, status: 'draft', draft: { assetId: 'p1', alt: 'Stage photo' }, published: null }
    const slot = { id: 'about.portrait', page: 'About', pagePath: '/about', kind: 'image', label: 'Main portrait', record, draftAsset: photo }
    const fetchMock = vi.fn((url, init = {}) => init.method === 'PUT'
      ? json({ ...record, rev: 5, draft: JSON.parse(init.body) })
      : json({ slots: [slot] }))
    vi.stubGlobal('fetch', fetchMock)
    render(
      <MemoryRouter initialEntries={['/admin/pages/about']}>
        <ToastProvider><Routes><Route path="/admin/pages/*" element={<PagesSection />} /></Routes></ToastProvider>
      </MemoryRouter>,
    )

    fireEvent.change(await screen.findByRole('textbox', { name: 'Description' }), { target: { value: 'New stage description' } })
    fireEvent.click(screen.getByRole('link', { name: 'Photos' }))
    await screen.findByRole('heading', { name: 'Photos' })
    await waitFor(() => {
      const save = fetchMock.mock.calls.find(([, options]) => options?.method === 'PUT')
      expect(save?.[0]).toBe('/api/admin/placements/about.portrait')
      expect(JSON.parse(save[1].body)).toMatchObject({ alt: 'New stage description', rev: 4 })
    })
  })

  it('saves where a chosen photo is cropped, after a pause', async () => {
    const slot = {
      id: 'about.portrait', page: 'About', pagePath: '/about', kind: 'image', label: 'Main portrait', aspect: '3 / 4', minWidth: 1200,
      builtInUrl: 'https://cdn/jake.webp', draftAsset: photo, liveAsset: null,
      record: { rev: 4, status: 'draft', draft: { assetId: 'p1', alt: 'Stage photo', focus: { x: 50, y: 50 }, zoom: 1 }, published: null },
    }
    const puts = []
    vi.stubGlobal('fetch', vi.fn((url, init = {}) => {
      if (init.method === 'PUT') {
        puts.push(JSON.parse(init.body))
        return json({ ...slot.record, rev: 5 })
      }
      return json({ slots: [slot] })
    }))
    render(
      <MemoryRouter initialEntries={['/admin/pages/about']}>
        <ToastProvider><Routes><Route path="/admin/pages/*" element={<PagesSection />} /></Routes></ToastProvider>
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Adjust crop' }))
    fireEvent.keyDown(screen.getByRole('group', { name: 'Main portrait: crop' }), { key: 'ArrowLeft' })
    await waitFor(() => expect(puts).toEqual([{ assetId: 'p1', alt: 'Stage photo', focus: { x: 48, y: 50 }, zoom: 1, trim: null, rev: 4 }]), { timeout: 3000 })
  })
})

describe('video spots', () => {
  const reelSlot = {
    id: 'contact.reel', page: 'Contact', pagePath: '/contact', kind: 'video', label: 'Video reel', aspect: '21 / 7',
    hint: 'Any video works', builtInUrl: null, draftAsset: { ...video, duration: 20 }, liveAsset: null,
    record: { rev: 2, status: 'draft', draft: { assetId: 'v1', alt: '', focus: { x: 50, y: 50 }, zoom: 1, trim: null }, published: null },
  }

  function renderReel(slot) {
    const puts = []
    vi.stubGlobal('fetch', vi.fn((url, init = {}) => {
      if (init.method === 'PUT') {
        puts.push(JSON.parse(init.body))
        return json({ ...slot.record, rev: 3 })
      }
      return json({ slots: [slot] })
    }))
    render(
      <MemoryRouter initialEntries={['/admin/pages/contact']}>
        <ToastProvider><Routes><Route path="/admin/pages/*" element={<PagesSection />} /></Routes></ToastProvider>
      </MemoryRouter>,
    )
    return puts
  }

  it('frames the reel poster in its thumbnail and offers Adjust crop', async () => {
    renderReel({ ...reelSlot, record: { ...reelSlot.record, draft: { ...reelSlot.record.draft, focus: { x: 20, y: 70 }, zoom: 1.5 } } })
    fireEvent.click(await screen.findByRole('button', { name: 'Adjust crop' }))

    const thumb = document.querySelector('.jd-spot-media img')
    expect(thumb).toHaveAttribute('src', video.posterUrl)
    expect(thumb.style.objectPosition).toBe('20% 70%')
    expect(thumb.style.transform).toBe('scale(1.5)')

    const frame = screen.getByRole('group', { name: 'Video reel: crop' })
    const framed = frame.querySelector('video')
    expect(framed).toHaveAttribute('src', video.url)
    expect(framed.muted).toBe(true)
    expect(framed).toHaveAttribute('loop')
    expect(framed.style.transform).toBe('scale(1.5)')
    expect(screen.getByText(/Drag the video/)).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Video reel: part that loops' })).toBeInTheDocument()
  })

  it('shows a new loop in the preview at once, saves it after a pause, and keeps it at least 2 seconds', async () => {
    const puts = renderReel(reelSlot)
    fireEvent.click(await screen.findByRole('button', { name: 'Adjust crop' }))
    const iframe = await waitFor(() => {
      const element = document.querySelector('.jd-preview iframe')
      expect(element).not.toBeNull()
      return element
    })
    const posted = vi.spyOn(iframe.contentWindow, 'postMessage')

    const start = screen.getByRole('slider', { name: 'Loop starts at' })
    const end = screen.getByRole('slider', { name: 'Loop ends at' })
    expect(start).toHaveAttribute('aria-valuetext', '0:00')
    expect(end).toHaveAttribute('aria-valuetext', '0:20')

    fireEvent.change(end, { target: { value: '12' } })
    fireEvent.change(start, { target: { value: '11' } })

    await waitFor(() => {
      const last = posted.mock.calls.at(-1)?.[0]
      expect(last?.collections.slots['contact.reel'].trim).toEqual({ start: 10, end: 12 })
    })
    expect(start).toHaveAttribute('aria-valuetext', '0:10')
    expect(puts).toEqual([])
    await waitFor(() => expect(puts).toEqual([
      { assetId: 'v1', alt: '', focus: { x: 50, y: 50 }, zoom: 1, trim: { start: 10, end: 12 }, rev: 2 },
    ]), { timeout: 3000 })

    fireEvent.click(screen.getByRole('button', { name: 'Reset the loop to the whole video' }))
    await waitFor(() => expect(puts.at(-1)?.trim).toBeNull(), { timeout: 3000 })
  })

  it('offers no crop for a video spot the page does not frame', async () => {
    renderReel({ ...reelSlot, id: 'contact.other-video', aspect: undefined })
    await screen.findByRole('button', { name: 'Choose video' })
    expect(screen.queryByRole('button', { name: 'Adjust crop' })).toBeNull()
  })
})

describe('dashboard links', () => {
  it('points each kind of item at its editor', () => {
    expect(adminLinkFor('results', '7')).toBe('/admin/results/7')
    expect(adminLinkFor('placements', 'about.portrait')).toBe('/admin/pages/about')
    expect(adminLinkFor('placements', 'services-page.act-1')).toBe('/admin/pages/services')
    expect(adminLinkFor('placements', 'results-page.stage')).toBe('/admin/pages/results')
    expect(adminLinkFor('placements', 'services.posing-only.hero')).toBe('/admin/pages/posing-only')
    expect(pageKeyOf({ pagePath: '/' })).toBe('home')
    expect(pageKeyOf({ pagePath: '/services/online-coaching' })).toBe('online-coaching')
  })
})
