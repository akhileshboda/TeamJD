import { useId, useRef, useState } from 'react'
import FindYourFitLink from '../FindYourFitLink'
import logoMask from '../../assets/logo-hover-nav.webp'
import { usePhone } from '../../hooks/usePhone'

// Desktop and tablets: a small question index beside a large answer card (tabs, arrow keys).
// Phones: native details. Home answers each question in a line or two, so the answer is read at a
// glance; the full answers live in the CMS (Jake's dashboard) and on the service pages. SHORT holds
// the Home wording for the known questions, keyed by question; any other question falls back to
// the first two sentences of its CMS answer.
const SHORT = {
  'Who is Team JD coaching for?': 'Anyone who wants to look or feel different, from complete beginners to athletes preparing for a stage. Jake builds every plan around you.',
  'How does online coaching actually work?': 'Your training and nutrition plan lives in our coaching app. You track progress there, message Jake any time, and get a live video call every fortnight.',
  'How long does competition preparation take?': 'Most preps run 12 to 24 weeks. Jake asks for one to two years of steady training before you start one.',
  'What federations do you coach for?': 'The major Australian federations, including ICN. Your posing and presentation are set to your federation\u2019s judging.',
  'Do I need to be local to Adelaide for personal training?': 'Yes, personal training is in person in Adelaide. Anywhere else, online coaching gives you the same attention.',
  "What's included in the posing-only package?": 'Your mandatory poses, your routine, your walk and your stage presence, tailored to your division, whether it\u2019s your first show or you\u2019re refining.',
  'How do I get started?': 'Book a free 15\u2011minute call. Jake learns your goals and tells you which coaching fits, with no obligation.',
  'Do I need previous experience to sign up?': 'Not for personal training, online coaching or posing. Competition prep needs one to two years of steady training first.',
}
function concise(faq = {}) {
  const key = String(faq.question || '').replace(/\u2019/g, "'").trim()
  if (SHORT[key]) return SHORT[key]
  const clean = String(faq.answer || '').replace(/\s*\u2014\s*/g, ', ').trim()
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g)
  return sentences ? sentences.slice(0, 2).join('').trim() : clean
}

export default function HomeFaq({ faqs = [] }) {
  const [active, setActive] = useState(0)
  const tabs = useRef([])
  const uid = useId()
  const phone = usePhone()
  if (!faqs.length) return null

  const onKey = (event, index) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (index + step + faqs.length) % faqs.length
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <section className="home-faq" data-tone="dark" data-cms-section="faqs" aria-labelledby="home-faq-title" style={{ '--logo-mask': `url(${logoMask})` }}>
      <h2 id="home-faq-title" className="jd-display">What people ask before they start.</h2>
      <div className="home-faq-board">
        <ul className="home-faq-index" role="tablist" aria-label="Questions" aria-orientation="vertical">
          {faqs.map((faq, index) => (
            <li key={faq.id || index} role="presentation">
              <button
                type="button"
                role="tab"
                id={`${uid}-tab-${index}`}
                aria-selected={index === active}
                aria-controls={`${uid}-pane`}
                tabIndex={index === active ? 0 : -1}
                ref={(node) => { tabs.current[index] = node }}
                onClick={() => setActive(index)}
                onKeyDown={(event) => onKey(event, index)}
              >
                <span>{faq.question}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="home-faq-pane" role="tabpanel" id={`${uid}-pane`} aria-labelledby={`${uid}-tab-${active}`}>
          <div className="home-faq-card">
            {/* Every answer sits in the same cell, only the open one visible, so the card is always
                as tall as the longest answer and the page never jumps between questions. */}
            <div className="home-faq-stack">
              {faqs.map((faq, index) => (
                <div key={faq.id || index} className={`home-faq-qa${index === active ? ' is-on' : ''}`} aria-hidden={index === active ? undefined : 'true'}>
                  <p className="q">{faq.question}</p>
                  <p className="a">{concise(faq)}</p>
                </div>
              ))}
            </div>
            <FindYourFitLink className="jd-cta">Find Your Fit <span className="jd-arrow" aria-hidden="true" /></FindYourFitLink>
            <p className="more">Something else? Jake will answer it on your free call.</p>
          </div>
        </div>
      </div>
      <div className="home-faq-phone">
        {faqs.map((faq, index) => (
          <details key={faq.id || index}>
            <summary><span>{faq.question}</span><span className="t" aria-hidden="true">+</span></summary>
            <p>{concise(faq)}</p>
          </details>
        ))}
        {/* phones: the desktop answer card's closing note, under the list */}
        {phone ? <p className="home-faq-more">Something else? Jake will answer it on your free call.</p> : null}
      </div>
    </section>
  )
}
