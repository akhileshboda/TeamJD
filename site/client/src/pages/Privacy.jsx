import { useEffect, useRef, useState } from 'react'
import FindYourFitLink from '../components/FindYourFitLink'
import { usePageMeta } from '../hooks/usePageMeta'
import { useSettings } from '../hooks/useSettings'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/legal.css'

// The privacy policy in the site's system: a dark opening with the page's name at display scale, then
// the policy in the room, with an index beside it that marks the section being read. Same policy as before, in plain
// sentences.
const SECTIONS = [
  { id: 'who', title: 'Who we are' },
  { id: 'collect', title: 'What we collect' },
  { id: 'use', title: 'How we use it' },
  { id: 'photos', title: 'Your progress photos' },
  { id: 'services', title: 'Services we use' },
  { id: 'keep', title: 'How long we keep it' },
  { id: 'rights', title: 'Your rights' },
  { id: 'contact', title: 'Questions' },
]

const External = ({ href, children }) => (
  <a className="jd-link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>
)

export default function Privacy() {
  usePageMeta({ page: 'privacy' })
  const rootRef = useRef(null)
  useNavTone(rootRef)
  const { contact } = useSettings()
  // The index marks the section being read.
  const [current, setCurrent] = useState(SECTIONS[0].id)
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id)
    }, { rootMargin: '-30% 0px -60% 0px' })
    root.querySelectorAll('.legal-text > section').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="jd-home jd-legal" ref={rootRef}>
      <section className="legal-open" data-tone="dark" aria-labelledby="privacy-title">
        <h1 id="privacy-title" className="jd-display">Privacy.</h1>
        <div className="legal-open-copy">
          <p>
            What Team JD collects when you visit, enquire or train with Jake, what it is used for, and how to
            have it changed or removed.
          </p>
          <p className="legal-date">Last updated August 2026.</p>
        </div>
      </section>

      <section className="legal-body" data-tone="light" aria-label="Privacy policy">
        <nav className="legal-index" aria-label="On this page">
          <ul>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={current === s.id ? 'true' : undefined}>{s.title}<span aria-hidden="true" className="jd-arrow" /></a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="legal-text">
          <section id="who" aria-labelledby="who-title">
            <h2 id="who-title" className="jd-display">Who we are</h2>
            <p>
              Jake Dedert trades as Team JD (&ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;). We look
              after your personal information. This policy explains how we collect, use, share and protect it
              when you visit team-jd.com.au or train with us.
            </p>
          </section>

          <section id="collect" aria-labelledby="collect-title">
            <h2 id="collect-title" className="jd-display">What we collect</h2>
            <p>
              We may collect what you give us directly: your name, email address and contact details; your
              fitness goals, health history and progress photos, for coaching; records of our emails and
              messages in the coaching app; payment details, which third-party providers process securely;
              and booking details through Calendly, which its own privacy policy covers.
            </p>
            <p>
              We also count visits to this website to see which pages are useful. This uses no cookies and
              stores no IP address: only the page viewed, the date, the type of device and the general source
              of the visit (for example, Instagram or a search engine).
            </p>
          </section>

          <section id="use" aria-labelledby="use-title">
            <h2 id="use-title" className="jd-display">How we use it</h2>
            <p>
              To coach you and fit the coaching to you, to track your progress and adjust your program, to
              talk with you about sessions, programs and updates, to process bookings and payments, and to
              improve this website and our coaching.
            </p>
          </section>

          <section id="photos" aria-labelledby="photos-title">
            <h2 id="photos-title" className="jd-display">Your progress photos</h2>
            <p>
              Progress photos you share are used only for coaching. We never share them publicly without your
              written consent. If you agree to a photo being used to show results, such as on our results
              page, you can withdraw that consent at any time by contacting us.
            </p>
          </section>

          <section id="services" aria-labelledby="services-title">
            <h2 id="services-title" className="jd-display">Services we use</h2>
            <p>
              Some of the services we use may collect information too. Calendly books calls and sessions,
              under <External href="https://calendly.com/privacy">Calendly&rsquo;s own privacy policy</External>.
              Payment processors handle billing. Coaching apps deliver your program and track your progress.
              Resend delivers website enquiries and confirmation emails, and Cloudflare Turnstile checks that
              an enquiry comes from a person, to stop automated abuse. The map on the contact page is Google
              Maps, under <External href="https://policies.google.com/privacy">Google&rsquo;s privacy policy</External>.
            </p>
          </section>

          <section id="keep" aria-labelledby="keep-title">
            <h2 id="keep-title" className="jd-display">How long we keep it</h2>
            <p>
              We keep your personal information for as long as we need it to coach you and to meet our legal
              obligations, and we take reasonable steps to protect it. No way of sending information over the
              internet is completely secure.
            </p>
          </section>

          <section id="rights" aria-labelledby="rights-title">
            <h2 id="rights-title" className="jd-display">Your rights</h2>
            <p>
              Under Australian privacy law you can ask to see the personal information we hold about you, ask
              us to correct anything that is wrong, ask us to delete it (unless the law requires us to keep it),
              and withdraw your consent wherever we rely on it.
            </p>
          </section>

          <section id="contact" aria-labelledby="contact-title">
            <h2 id="contact-title" className="jd-display">Questions</h2>
            <p>
              For anything about this policy, or to use any of these rights, email{' '}
              {contact.email ? <a className="jd-link legal-email" href={`mailto:${contact.email}`}>{contact.email}</a> : 'Jake'}
              {' '}or start with <FindYourFitLink className="jd-link">Find Your Fit</FindYourFitLink>.
            </p>
          </section>
        </div>
      </section>
    </div>
  )
}
