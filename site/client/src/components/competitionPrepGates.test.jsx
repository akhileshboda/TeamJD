import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import services from '../../../server/seed/services.json'
import { CONSULTATION_PRICING_COPY } from '../utils/servicePricing'
import CompetitionPrepAccessGate from './CompetitionPrepAccessGate'
import ServiceStart from './service/ServiceStart'
import { stepFor } from './service/path'
import {
  FIND_YOUR_FIT_SESSION_KEY,
  FIND_YOUR_FIT_SESSION_VERSION,
  FindYourFitSessionProvider,
  readFindYourFitSession,
  useFindYourFitSession,
} from '../context/FindYourFitSession'

// The seed still holds the placeholder form, so Apply books the prep assessment (SERVICE-DETAIL-BRIEF.md).
const prepService = services.find((service) => service.slug === 'competition-preparation')
const ASSESSMENT = prepService.cta_url
// Once Jake's real form is in the CMS, Apply goes there and never to a booking link.
const prepWithForm = { ...prepService, application_url: 'https://form.typeform.com/to/teamjdprep' }

afterEach(() => {
  cleanup()
  window.sessionStorage.clear()
})

function seedSession(outcome, competitionPrepPageBypass = false) {
  window.sessionStorage.setItem(FIND_YOUR_FIT_SESSION_KEY, JSON.stringify({
    version: FIND_YOUR_FIT_SESSION_VERSION,
    outcome,
    competitionPrepPageBypass,
  }))
}

function Start({ service = prepService }) {
  return <ServiceStart id="how-it-starts" service={service} services={services} step={stepFor(service)} tone="#20262a" />
}

function GateHarness() {
  const { canViewCompetitionPrep } = useFindYourFitSession()
  if (!canViewCompetitionPrep) return <CompetitionPrepAccessGate service={prepService} services={services} />
  return (
    <>
      <h1>Competition Preparation service details</h1>
      <Start />
    </>
  )
}

function renderWithin(children) {
  return render(
    <MemoryRouter initialEntries={['/services/competition-preparation']}>
      <FindYourFitSessionProvider>{children}</FindYourFitSessionProvider>
    </MemoryRouter>,
  )
}

const renderGate = () => renderWithin(<GateHarness />)
const APPLY = /Apply for competition prep/i

describe('Competition Preparation soft gates', () => {
  it('hides page content until the visitor completes or bypasses the access checkpoint', () => {
    const view = renderGate()

    expect(screen.getByRole('heading', { name: /Find your fit before exploring/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Competition Preparation service details' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'See competition preparation anyway' }))
    expect(screen.getByRole('heading', { name: 'Competition Preparation service details' })).toBeInTheDocument()
    expect(readFindYourFitSession().competitionPrepPageBypass).toBe(true)

    view.unmount()
    renderGate()
    expect(screen.getByRole('heading', { name: 'Competition Preparation service details' })).toBeInTheDocument()
  })

  it('uses a valid prep result for both page access and a direct Apply link', () => {
    seedSession({
      status: 'recommended',
      recommendationSlug: prepService.slug,
      qualifiesSlug: prepService.slug,
      reason: 'Competition Preparation is the right match.',
      evidence: [],
    })

    renderGate()

    expect(screen.getByRole('heading', { name: 'Competition Preparation service details' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: APPLY })).toHaveAttribute('href', ASSESSMENT)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps a different-service result gated and names that recommendation', () => {
    seedSession({
      status: 'recommended',
      recommendationSlug: 'online-coaching',
      qualifiesSlug: null,
      reason: 'Online Coaching is the better starting point.',
      evidence: [],
    })

    renderGate()

    expect(screen.getByRole('heading', { name: 'Online Coaching is your current match.' })).toBeInTheDocument()
    expect(screen.getByText('Your current match')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Competition Preparation service details' })).not.toBeInTheDocument()
  })

  it('does not let a remembered page bypass skip the application checkpoint', async () => {
    seedSession(null, true)
    renderGate()

    const trigger = screen.getByRole('button', { name: APPLY })
    fireEvent.click(trigger)

    expect(screen.getByRole('dialog', { name: /Complete Find Your Fit before applying/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Start Find Your Fit/ })).toHaveAttribute(
      'href',
      '/services/competition-preparation#find-your-fit',
    )
    expect(screen.getByRole('link', { name: /Continue to the application anyway/ })).toHaveAttribute('href', ASSESSMENT)

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('closes the application checkpoint with Escape and restores focus', async () => {
    seedSession(null, true)
    renderGate()

    const trigger = screen.getByRole('button', { name: APPLY })
    fireEvent.click(trigger)
    fireEvent.keyDown(window, { key: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('puts the price last, beside Apply, and says readiness is assessed first', () => {
    seedSession(null, true)
    renderWithin(<Start />)

    const pricing = screen.getByText(CONSULTATION_PRICING_COPY)
    const action = screen.getByRole('button', { name: APPLY })
    expect(pricing.compareDocumentPosition(action)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.getByText(/30-minute prep assessment/)).toBeInTheDocument()
  })

  it('drops the assessment line once the real application form exists', () => {
    seedSession(null, true)
    renderWithin(<Start service={prepWithForm} />)
    expect(screen.queryByText(/30-minute prep assessment/)).not.toBeInTheDocument()
  })
})

// Apply only ever leads to the prep assessment (while the form is a placeholder) or to the
// application form (once it exists), in every session state.
describe('Competition Preparation application destination', () => {
  const SESSION_STATES = [
    ['no Find Your Fit result', null, true],
    [
      'a consult outcome',
      { status: 'consult', recommendationSlug: null, qualifiesSlug: null, reason: 'Talk first.', evidence: [] },
      true,
    ],
    [
      'another service recommended',
      { status: 'recommended', recommendationSlug: 'online-coaching', qualifiesSlug: null, reason: 'Online Coaching first.', evidence: [] },
      true,
    ],
    [
      'a qualifying prep result',
      { status: 'recommended', recommendationSlug: 'competition-preparation', qualifiesSlug: 'competition-preparation', reason: 'Prep is the match.', evidence: [] },
      false,
    ],
  ]

  function openAnyCheckpoint() {
    const trigger = screen.queryAllByRole('button', { name: APPLY })[0]
    if (trigger) fireEvent.click(trigger)
  }

  const outbound = () => Array.from(document.querySelectorAll('a[target="_blank"]')).filter((link) => !link.closest('.svd-start-facts'))

  it.each(SESSION_STATES)('books the prep assessment with %s while the form is a placeholder', (_label, outcome, bypass) => {
    seedSession(outcome, bypass)
    renderWithin(<Start />)
    openAnyCheckpoint()

    expect(outbound().length).toBeGreaterThan(0)
    outbound().forEach((link) => expect(link.getAttribute('href')).toBe(ASSESSMENT))
  })

  it.each(SESSION_STATES)('renders no Calendly link with %s once the form exists', (_label, outcome, bypass) => {
    seedSession(outcome, bypass)
    renderWithin(<Start service={prepWithForm} />)

    expect(document.querySelectorAll('a[href*="calendly.com"]')).toHaveLength(0)
    openAnyCheckpoint()
    expect(document.querySelectorAll('a[href*="calendly.com"]')).toHaveLength(0)
    outbound().forEach((link) => expect(link.getAttribute('href')).toBe(prepWithForm.application_url))
  })

  it('restores body scroll when the checkpoint unmounts while open', async () => {
    const previousOverflow = document.body.style.overflow
    seedSession(null, true)
    const view = renderGate()

    fireEvent.click(screen.getByRole('button', { name: APPLY }))
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    expect(document.body.style.overflow).toBe('hidden')

    view.unmount()
    expect(document.body.style.overflow).toBe(previousOverflow)
  })
})
