import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Contact from './Contact'

vi.mock('../components/SectionReveal', () => ({
  default: ({ children, className = '' }) => <div className={className}>{children}</div>,
}))

vi.mock('../components/ContactMediaReel', () => ({
  default: ({ youtubeId, poster, credit, creditHref }) => (
    <figure
      data-testid="contact-media-reel"
      data-youtube-id={youtubeId}
      data-credit={credit}
      data-credit-href={creditHref}
    >
      <img data-testid="contact-media-poster" src={poster} alt="" />
    </figure>
  ),
}))

vi.mock('../hooks/useKit', () => ({ useKit: () => {} }))
vi.mock('../hooks/useNavTone', () => ({ useNavTone: () => {} }))

const SERVICES = [
  {
    id: 'competition-prep', slug: 'competition-preparation', name: 'Competition Preparation',
    application_required: true, application_url: 'https://form.typeform.com/to/x', application_cta_text: 'Apply for Competition Prep',
    cta_url: 'https://calendly.com/team-jd/30min', cta_text: 'Request Prep Assessment',
    facts: [{ label: 'Entry', value: 'Readiness assessed' }], pricing: { mode: 'consultation', tiers: [] },
  },
  {
    id: 'online-coaching', slug: 'online-coaching', name: 'Online Coaching',
    cta_url: 'https://calendly.com/team-jd/15min', cta_text: 'Book Online Coaching Consult',
    facts: [{ label: 'Delivery', value: 'Worldwide' }], pricing: { mode: 'consultation', tiers: [] },
  },
  {
    id: 'personal-training', slug: 'personal-training', name: 'Personal Training',
    cta_url: 'https://calendly.com/team-jd/train-with-jd', cta_text: 'Book Personal Training Consult',
    venue: { name: 'Form First Studio', address: '6/22 Ware Street, Thebarton SA 5031' },
    facts: [{ label: 'Location', value: 'Form First Studio, Thebarton', url: 'https://www.google.com/maps/search/?api=1&query=Form%20First' }],
    pricing: { mode: 'priced', tiers: [{ label: 'Solo sessions', price: '$85', unit: 'per session' }, { label: 'Joint sessions', price: '$75', unit: 'per person, per session' }] },
  },
  {
    id: 'posing-only', slug: 'posing-only', name: 'Posing',
    cta_url: 'https://calendly.com/team-jd/1-on-1-posing-session', cta_text: 'Book Posing Session',
    pricing: { mode: 'priced', tiers: [{ label: 'Posing session', price: '$120', unit: 'per session' }] },
  },
]

vi.mock('../hooks/useContent', () => ({
  useContent: (collection) => ({ data: collection === 'services' ? SERVICES : null, loading: false, error: null }),
}))

vi.mock('../hooks/useSettings', async () => {
  const { CONTACT_FALLBACK } = await import('../content/siteDefaults')
  return { useSettings: () => ({ contact: CONTACT_FALLBACK, seo: {} }) }
})

vi.mock('../hooks/useAssets', () => ({
  useAssets: () => (assetPath) => assetPath,
  useMedia: () => (slotId, assetPath, alt = '') => ({ src: assetPath, alt, poster: '', replaced: false, ready: true }),
  framedImageStyle: () => undefined,
}))

vi.mock('../components/TurnstileWidget', async () => {
  const React = await import('react')
  return {
    default: React.forwardRef(function MockTurnstile({ onToken }, ref) {
      React.useEffect(() => onToken('verified-turnstile-token'), [onToken])
      React.useImperativeHandle(ref, () => ({
        reset: () => onToken('verified-turnstile-token'),
      }))
      return <div data-testid="turnstile-widget" />
    }),
  }
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderContact(initialEntry = '/contact') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Contact />
    </MemoryRouter>,
  )
}

describe('Contact page', () => {
  it('leads with Find Your Fit, then where, how to reach Jake and booking', () => {
    const { container } = renderContact()

    expect(screen.getByRole('heading', { level: 1, name: 'Let’s find your fit.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Book a session' })).toHaveAttribute('href', '#contact-book')
    expect(screen.getByRole('link', { name: 'Ask a question' })).toHaveAttribute('href', '#contact-enquiry')
    expect(container.querySelector('#contact-book')).toBeInTheDocument()
    expect(container.querySelector('#contact-enquiry')).toBeInTheDocument()

    // Find Your Fit opens the finder overlay on this page, first in the page and again at the end
    const fits = screen.getAllByRole('link', { name: /Find Your Fit/i })
    expect(fits.length).toBeGreaterThanOrEqual(2)
    fits.forEach((link) => expect(link).toHaveAttribute('href', '/contact#find-your-fit'))
    expect(container.querySelector('a[data-find-your-fit-trigger]').textContent).toMatch(/Find Your Fit/)

    // the order of the acts
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings).toEqual(['Train with me in person.', 'Ask me directly.', 'Book straight in.'])
  })

  it('shows the Form First address from the CMS and loads the map only when asked', () => {
    renderContact()

    expect(screen.getByText('6/22 Ware Street, Thebarton SA 5031')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Get directions/i })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=Form%20First',
    )
    expect(document.querySelector('iframe')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Show the map/i }))
    const map = screen.getByTitle('Map of Form First Studio, 6/22 Ware Street, Thebarton SA 5031')
    expect(map.getAttribute('src')).toMatch(/^https:\/\/www\.google\.com\/maps\?q=Form%20First%20Studio/)
    expect(screen.queryByRole('button', { name: /Show the map/i })).not.toBeInTheDocument()
  })

  it('books each service from the CMS, prices beside the buttons, comp prep through its assessment', () => {
    renderContact()
    const book = document.querySelector('#contact-book')
    const rows = [...book.querySelectorAll('.ct-book-row')]
    expect(rows.map((row) => within(row).getByRole('heading', { level: 3 }).textContent)).toEqual([
      'Personal Training', 'Online Coaching', 'Posing', 'Competition Preparation',
    ])

    const training = within(rows[0])
    expect(training.getByText('$85 per session')).toBeInTheDocument()
    expect(training.getByText('Joint sessions: $75 per person, per session')).toBeInTheDocument()
    const booking = training.getByRole('link', { name: /Book Personal Training Consult/i })
    expect(booking).toHaveAttribute('href', 'https://calendly.com/team-jd/train-with-jd')
    expect(booking).toHaveAttribute('target', '_blank')
    expect(booking).toHaveAttribute('rel', 'noopener noreferrer')
    expect(within(rows[1]).getByText('Priced after a consult')).toBeInTheDocument()

    // competition prep never shows a booking or application link here: it goes to its own page
    const prep = within(rows[3])
    expect(prep.getByRole('link', { name: /Apply for Competition Prep/i })).toHaveAttribute('href', '/services/competition-preparation')
    expect(rows[3].innerHTML).not.toMatch(/calendly|typeform/)
  })

  it('keeps the enquiry form accessible and removes the local email-client flow', async () => {
    renderContact()

    const form = screen.getByRole('form', { name: 'Contact Jake' })
    expect(form).not.toHaveAttribute('action')
    expect(form).not.toHaveAttribute('method')

    expect(screen.getByLabelText('First Name')).toBeRequired()
    expect(screen.getByLabelText('Last Name')).not.toBeRequired()
    expect(screen.getByLabelText('Email Address')).toBeRequired()
    expect(screen.getByLabelText('Your Message')).toBeRequired()

    const requiredLabels = [...form.querySelectorAll('.form-label--required')]
    expect(requiredLabels.map((label) => label.textContent.trim())).toEqual([
      'First Name',
      'Email Address',
      'Your Message',
    ])
    expect(form.querySelector('.contact-form-required-note')).toHaveTextContent('* Required')

    const serviceSelect = screen.getByLabelText('Interested In')
    expect(within(serviceSelect).getByRole('option', { name: 'Competition Preparation' })).toBeInTheDocument()
    expect(within(serviceSelect).getByRole('option', { name: 'General Question' })).toBeInTheDocument()
    const button = screen.getByRole('button', { name: /Send enquiry/i })
    expect(button).toHaveAttribute('type', 'submit')
    await waitFor(() => expect(button).toBeEnabled())
    expect(screen.getByTestId('turnstile-widget')).toBeInTheDocument()
    expect(screen.getByText(/Resend delivers your enquiry/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
  })

  it('posts the expected request and clears fields only after success', async () => {
    const request = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    })
    vi.stubGlobal('fetch', request)
    renderContact('/contact?service=online-coaching')

    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Akhil' } })
    fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Boda' } })
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'enquiries@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Your Message'), {
      target: { value: 'I would like some clarity about coaching.' },
    })

    await waitFor(() => expect(screen.getByRole('button', { name: /Send enquiry/i })).toBeEnabled())
    fireEvent.submit(screen.getByRole('form', { name: 'Contact Jake' }))

    await waitFor(() => expect(request).toHaveBeenCalledTimes(1))
    const [url, options] = request.mock.calls[0]
    const payload = JSON.parse(options.body)
    expect(url).toBe('/api/enquiries')
    expect(options.method).toBe('POST')
    expect(payload).toMatchObject({
      firstName: 'Akhil',
      lastName: 'Boda',
      email: 'enquiries@example.com',
      service: 'online-coaching',
      message: 'I would like some clarity about coaching.',
      website: '',
      turnstileToken: 'verified-turnstile-token',
    })
    expect(payload.submissionId).toMatch(/^[0-9a-f-]{36}$/i)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/confirmation is on its way/i))
    expect(screen.getByLabelText('First Name')).toHaveValue('')
    expect(screen.getByLabelText('Email Address')).toHaveValue('')
  })

  it('shows pending state and preserves entered data after a delivery error', async () => {
    let resolveRequest
    const request = vi.fn().mockImplementation(() => new Promise((resolve) => {
      resolveRequest = resolve
    }))
    vi.stubGlobal('fetch', request)
    renderContact()

    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Akhil' } })
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'enquiries@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Your Message'), {
      target: { value: 'Please keep this message after an error.' },
    })
    await waitFor(() => expect(screen.getByRole('button', { name: /Send enquiry/i })).toBeEnabled())
    fireEvent.submit(screen.getByRole('form', { name: 'Contact Jake' }))

    expect(await screen.findByRole('button', { name: 'Sending…' })).toBeDisabled()
    resolveRequest({
      ok: false,
      json: async () => ({ error: { message: 'Enquiries are temporarily at capacity.' } }),
    })

    expect(await screen.findByRole('alert')).toHaveTextContent('temporarily at capacity')
    expect(screen.getByLabelText('First Name')).toHaveValue('Akhil')
    expect(screen.getByLabelText('Email Address')).toHaveValue('enquiries@example.com')
    expect(screen.getByLabelText('Your Message')).toHaveValue('Please keep this message after an error.')
  })

  it('reuses an idempotency reference only while the failed payload is unchanged', async () => {
    const request = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: { message: 'Delivery failed.' } }),
    })
    vi.stubGlobal('fetch', request)
    renderContact()

    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Akhil' } })
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'enquiries@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Your Message'), {
      target: { value: 'Original message.' },
    })
    const form = screen.getByRole('form', { name: 'Contact Jake' })
    const submit = () => fireEvent.submit(form)

    await waitFor(() => expect(screen.getByRole('button', { name: /Send enquiry/i })).toBeEnabled())
    submit()
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1))
    const firstId = JSON.parse(request.mock.calls[0][1].body).submissionId

    await waitFor(() => expect(screen.getByRole('button', { name: /Send enquiry/i })).toBeEnabled())
    submit()
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2))
    const retryId = JSON.parse(request.mock.calls[1][1].body).submissionId
    expect(retryId).toBe(firstId)

    fireEvent.change(screen.getByLabelText('Your Message'), {
      target: { value: 'Changed after the failed delivery.' },
    })
    await waitFor(() => expect(screen.getByRole('button', { name: /Send enquiry/i })).toBeEnabled())
    submit()
    await waitFor(() => expect(request).toHaveBeenCalledTimes(3))
    const changedId = JSON.parse(request.mock.calls[2][1].body).submissionId
    expect(changedId).not.toBe(firstId)
  })

  it('preselects the unsure enquiry from a valid finder handoff and rejects unknown values', () => {
    const { unmount } = renderContact('/contact?service=unsure#contact-enquiry')

    expect(screen.getByLabelText('Interested In')).toHaveValue('unsure')

    unmount()
    renderContact('/contact?service=not-a-service')
    expect(screen.getByLabelText('Interested In')).toHaveValue('')
  })

  it('keeps both contact social links external and secure', () => {
    renderContact()

    const instagram = screen.getByRole('link', { name: /Instagram @jake_dedert_teamjd_coaching/i })
    const facebook = screen.getByRole('link', { name: /^Facebook/i })

    expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/jake_dedert_teamjd_coaching/')
    expect(facebook).toHaveAttribute(
      'href',
      'https://www.facebook.com/p/Jake-Dedert-Team-JD-Coaching-100063678694779/',
    )

    ;[instagram, facebook].forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })
  })

  it('keeps the reel in its photo spot and drops the social photo strip', () => {
    renderContact()

    expect(screen.getByTestId('contact-media-reel')).toHaveAttribute(
      'data-youtube-id',
      'GbQomqb28os',
    )
    expect(screen.getByTestId('contact-media-reel')).toHaveAttribute('data-credit', 'Nike')
    expect(screen.getByTestId('contact-media-reel')).toHaveAttribute(
      'data-credit-href',
      'https://www.youtube.com/watch?v=GbQomqb28os',
    )
    expect(screen.getByTestId('contact-media-poster')).toHaveAttribute(
      'src',
      '/api/assets/video-contact-athlete-reel-poster',
    )
    // the strip repeated Home's photos (CONTACT-BRIEF.md): the socials are plain links now
    expect(document.querySelectorAll('img[src*="gallery-"]')).toHaveLength(0)
    expect(screen.getByRole('link', { name: /^Email jake@team-jd\.com\.au/ })).toHaveAttribute('href', 'mailto:jake@team-jd.com.au')
  })
})
