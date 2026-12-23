import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import ServiceSession from './ServiceSignatures'

const state = vi.hoisted(() => ({ chosen: null }))
vi.mock('../../hooks/useAssets', async (importOriginal) => ({
  ...await importOriginal(),
  useMedia: () => (slotId, src, alt) => state.chosen
    ? { ...state.chosen, slotId, replaced: true }
    : { src, alt, slotId, replaced: false },
}))
afterEach(() => { cleanup(); state.chosen = null })
const service = { id: 'online-coaching', slug: 'online-coaching', name: 'Online Coaching', description: 'Your plan and check-ins.', includes: [{ title: 'Training', description: 'Built for you.' }] }

describe('service session photos', () => {
  it('keeps session content without repeating the default result or leaving an empty figure', () => {
    const { container } = render(<ServiceSession id="session" service={service} tone="#b8cbd6" />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('I read every check-in.')
    expect(screen.getByText(service.description)).toBeInTheDocument()
    expect(container.querySelector('figure')).toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
  })
  it('still renders a CMS-selected photo with its saved alt text and framing', () => {
    state.chosen = { src: 'https://example.test/chosen.webp', alt: 'Chosen coaching photo', focus: { x: 25, y: 15 }, zoom: 1.2 }
    const { container } = render(<ServiceSession id="session" service={service} tone="#b8cbd6" split />)
    const photo = screen.getByRole('img', { name: state.chosen.alt })
    expect(photo).toHaveAttribute('src', state.chosen.src)
    expect(photo.style.objectPosition).toBe('25% 15%')
    expect(photo.style.transform).toBe('scale(1.2)')
    expect(container.querySelector('figure')).toHaveAttribute('data-cms-section', 'services.online-coaching.body')
  })
})
