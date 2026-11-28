import { useCallback, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FindYourFitLink from '../FindYourFitLink'
import TurnstileWidget from '../TurnstileWidget'

// The enquiry form (CONTACT-BRIEF.md): same endpoint, validation, honeypot and Turnstile as before the
// redesign. Only its look changed (styles/contact.css), so its tests (pages/Contact.test.jsx) still hold.

const CONTACT_SERVICE_VALUES = new Set([
  'competition-prep',
  'online-coaching',
  'personal-training',
  'posing-only',
  'unsure',
  'general',
])

function createSubmissionId() {
  return crypto.randomUUID()
}

export default function ContactEnquiry() {
  const [searchParams] = useSearchParams()
  const requestedService = searchParams.get('service')
  const initialService = CONTACT_SERVICE_VALUES.has(requestedService) ? requestedService : ''
  const turnstileRef = useRef(null)
  const submissionIdRef = useRef(createSubmissionId())
  const payloadSignatureRef = useRef(null)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [securityStatus, setSecurityStatus] = useState('')
  const [submitStatus, setSubmitStatus] = useState({ type: 'idle', message: '' })
  const handleTurnstileToken = useCallback((token) => setTurnstileToken(token), [])
  const handleTurnstileStatus = useCallback((message) => setSecurityStatus(message), [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!turnstileToken || submitStatus.type === 'pending') {
      setSubmitStatus({ type: 'error', message: 'Complete the security check before sending.' })
      return
    }

    const form = event.currentTarget
    const data = new FormData(form)
    const formValues = {
      firstName: data.get('firstName'),
      lastName: data.get('lastName'),
      email: data.get('email'),
      service: data.get('service'),
      message: data.get('message'),
      website: data.get('website'),
    }
    const payloadSignature = JSON.stringify(formValues)
    if (payloadSignatureRef.current && payloadSignatureRef.current !== payloadSignature) {
      submissionIdRef.current = createSubmissionId()
    }
    payloadSignatureRef.current = payloadSignature

    const payload = {
      ...formValues,
      submissionId: submissionIdRef.current,
      turnstileToken,
    }

    setSubmitStatus({ type: 'pending', message: 'Sending your enquiry…' })

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(result?.error?.message || 'Your enquiry could not be sent. Please try again.')
      }

      form.reset()
      submissionIdRef.current = createSubmissionId()
      payloadSignatureRef.current = null
      setTurnstileToken('')
      turnstileRef.current?.reset()
      setSubmitStatus({
        type: 'success',
        message: 'Your enquiry has been sent. A confirmation is on its way to your email.',
      })
    } catch (error) {
      setSubmitStatus({
        type: 'error',
        message: error instanceof Error
          ? error.message
          : 'Your enquiry could not be sent. Please try again.',
      })
      setTurnstileToken('')
      turnstileRef.current?.reset()
    }
  }

  return (
    <form className="contact-enquiry-form" aria-label="Contact Jake" onSubmit={handleSubmit}>
      <p className="contact-form-required-note">
        <span aria-hidden="true">*</span> Required
      </p>

      <div className="form-name-grid">
        <div className="form-group">
          <label className="form-label form-label--required" htmlFor="contact-first">
            First name
          </label>
          <input
            className="form-input"
            type="text"
            id="contact-first"
            name="firstName"
            placeholder="First name"
            autoComplete="given-name"
            required
            maxLength={100}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contact-last">
            Last name
          </label>
          <input
            className="form-input"
            type="text"
            id="contact-last"
            name="lastName"
            placeholder="Last name"
            autoComplete="family-name"
            maxLength={100}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label form-label--required" htmlFor="contact-email">
          Email address
        </label>
        <input
          className="form-input"
          type="email"
          id="contact-email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          maxLength={254}
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="contact-service">
          Interested in
        </label>
        <select
          key={initialService || 'empty'}
          className="form-input form-select"
          id="contact-service"
          name="service"
          defaultValue={initialService}
        >
          <option value="">Select a service&hellip;</option>
          <option value="competition-prep">Competition preparation</option>
          <option value="online-coaching">Online coaching</option>
          <option value="personal-training">Personal training</option>
          <option value="posing-only">Posing</option>
          <option value="unsure">Not sure yet</option>
          <option value="general">A general question</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label form-label--required" htmlFor="contact-message">
          Your message
        </label>
        <textarea
          className="form-textarea"
          id="contact-message"
          name="message"
          placeholder="What would you like to ask Jake?"
          required
          maxLength={5000}
        />
      </div>

      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <TurnstileWidget ref={turnstileRef} onToken={handleTurnstileToken} onStatus={handleTurnstileStatus} />
      {securityStatus && (
        <p className="contact-form-security-status" role="status" aria-live="polite">
          {securityStatus}
        </p>
      )}

      <div className="contact-form-actions">
        <button
          type="submit"
          className="jd-cta contact-form-send"
          disabled={submitStatus.type === 'pending' || !turnstileToken}
        >
          {submitStatus.type === 'pending' ? 'Sending…' : 'Send enquiry'}
          <span aria-hidden="true" className="jd-arrow" />
        </button>
        <p>
          Looking for coaching? <FindYourFitLink className="jd-link">Start with Find Your Fit.</FindYourFitLink>
        </p>
      </div>

      <p
        className={`contact-form-status contact-form-status--${submitStatus.type}`}
        role={submitStatus.type === 'error' ? 'alert' : 'status'}
        aria-live="polite"
      >
        {submitStatus.message}
      </p>

      <p className="contact-form-disclosure">
        Your message goes to Jake by email, and you get a copy. A quick security check keeps out spam.
        More in our <Link to="/privacy">privacy policy</Link>.
      </p>
    </form>
  )
}
