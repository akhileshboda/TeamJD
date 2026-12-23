import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ResultMedia from './ResultMedia'
import ResultsViewer from './ResultsViewer'

vi.mock('../hooks/useAssets', () => ({
  useAssets: () => (path) => path,
}))

vi.mock('../hooks/useContent', () => ({
  useContent: () => ({ data: [{ id: 'online-coaching', slug: 'online-coaching' }] }),
}))

afterEach(() => cleanup())

const result = {
  id: 'reference-training-01',
  src: 'https://images.example.com/training.jpg',
  alt: 'Athlete training with a coach',
  caption: 'Personal Training Reference — Guided strength work',
  category: 'training',
  kind: 'client',
}

describe('ResultMedia', () => {
  it('keeps an uncurated subject complete inside a square ambient frame', () => {
    render(<ResultMedia result={result} src={result.src} />)

    const media = document.querySelector('.result-media')
    const foreground = screen.getByRole('img', { name: result.alt })

    expect(media).toHaveAttribute('data-fit', 'contain')
    expect(media).toHaveStyle({
      '--result-focus-x': '50%',
      '--result-focus-y': '50%',
    })
    expect(document.querySelector('.result-media-ambient')).toHaveAttribute('aria-hidden', 'true')
    expect(foreground).toHaveClass('result-media-foreground')

    fireEvent.load(foreground)
    expect(media).toHaveAttribute('data-loaded', 'true')
  })

  it('applies curated cover focal points without duplicating meaningful alt text', () => {
    const coverResult = {
      ...result,
      presentation: {
        fit: 'cover',
        focus: { x: 28, y: 36 },
      },
    }

    render(<ResultMedia result={coverResult} src={coverResult.src} />)

    const media = document.querySelector('.result-media')
    expect(media).toHaveAttribute('data-fit', 'cover')
    expect(media).toHaveStyle({
      '--result-focus-x': '28%',
      '--result-focus-y': '36%',
    })
    expect(document.querySelector('.result-media-ambient')).not.toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(1)
  })
})

describe('ResultsViewer', () => {
  it('supports arrow navigation and Escape without changing the shared lightbox', () => {
    const onNext = vi.fn()
    const onClose = vi.fn()

    render(
      <ResultsViewer
        result={result}
        position={1}
        total={2}
        previousResult={null}
        nextResult={{ ...result, id: 'reference-training-02' }}
        onPrevious={vi.fn()}
        onNext={onNext}
        onClose={onClose}
      />,
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onNext).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('uses the same rich story structure as the homepage preview', () => {
    const clientResult = {
      ...result,
      id: 'client-training-01',
      kind: 'client',
      name: 'Stronger movement with direct coaching',
      location: 'Personal Training',
      duration: '12 Weeks',
      summary: 'A structured strength result built around movement quality.',
      testimonial: {
        quote: 'Every session had a clear purpose.',
        author: 'Training Client',
        result: 'Stronger Technique',
      },
    }

    const { rerender } = render(
      <ResultsViewer
        result={clientResult}
        position={1}
        total={1}
        previousResult={null}
        nextResult={null}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: clientResult.name })).toBeInTheDocument()
    expect(screen.getByText('12 Weeks')).toBeInTheDocument()
    expect(screen.getByText(clientResult.summary)).toBeInTheDocument()
    expect(screen.getByText(clientResult.testimonial.quote)).toBeInTheDocument()
    expect(screen.getByText('Training Client').closest('figcaption')).toHaveTextContent(
      'Training Client · Stronger Technique',
    )

    rerender(
      <ResultsViewer
        result={result}
        position={1}
        total={1}
        previousResult={null}
        nextResult={null}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    // A result with no summary gets no made-up description.
    expect(document.querySelector('.result-story-summary')).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-describedby')
    expect(document.querySelector('.result-story-testimonial')).not.toBeInTheDocument()
  })

  it('shows the photo whole beside plain words, with no pill and no story toggle', () => {
    render(
      <ResultsViewer
        result={result}
        position={2}
        total={5}
        previousResult={{ ...result, id: 'reference-training-00' }}
        nextResult={null}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    const media = document.querySelector('.story-sheet-photo .result-media')
    expect(media).toHaveClass('result-media--whole')
    expect(media).toHaveAttribute('data-fit', 'contain')
    expect(document.querySelector('.result-media-ambient')).not.toBeInTheDocument()
    expect(document.querySelector('.result-story-badge')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /story/i })).not.toBeInTheDocument()
    // without a router the service reads as plain words, in sentence case
    expect(screen.getByText('Personal training')).toHaveClass('story-sheet-service')
    expect(screen.getByText('2 of 5')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous result' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next result' })).toBeDisabled()
  })

  it('links the service to its own page', () => {
    render(
      <MemoryRouter>
        <ResultsViewer
          result={{ ...result, serviceId: 'online-coaching' }}
          position={1}
          total={1}
          previousResult={null}
          nextResult={null}
          onPrevious={vi.fn()}
          onNext={vi.fn()}
          onClose={vi.fn()}
        />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Online coaching' })).toHaveAttribute('href', '/services/online-coaching')
  })
})
