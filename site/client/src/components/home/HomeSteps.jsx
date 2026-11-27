import { useEffect, useRef, useState } from 'react'
import FindYourFitLink from '../FindYourFitLink'
import Framed from './Framed'
import { every } from '../../kit/clock.js'
import { usePhone } from '../../hooks/usePhone'
import { useTablet } from '../../hooks/useTablet'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Facts from the CMS services and FAQs: the free 15-minute Calendly consult, the coaching app,
// fortnightly live video for online clients. Each step has a real photo for the 16:9 frame.
const STEPS = [
  {
    title: 'Find Your Fit',
    body: 'Answer a few questions about what you want to change. It points you to the right kind of coaching, in person or online.',
    img: `${R2}/site-assets/misc/form-first-thebarton-strength-space.webp`, pos: '50% 55%', alt: 'Squat racks and benches at Form First Studio in Thebarton',
  },
  {
    title: 'A free 15‑minute call',
    body: 'You talk to Jake, not a salesperson. Tell him where you’re starting from. Nobody is judging the starting point.',
    img: `${R2}/site-assets/gallery/gallery-social-facebook-coaching-2020.webp`, pos: '50% 22%', alt: 'Jake backstage with two of his clients',
  },
  {
    title: 'Your plan',
    body: 'Training and food built around your week, your gym and the food you actually eat, all in one coaching app.',
    img: `${R2}/site-assets/gallery/gallery-social-facebook-training-detail-2019.webp`, pos: '50% 40%', alt: 'Jake mid-set, training in the gym',
  },
  {
    title: 'Check-ins with Jake',
    body: 'In person, Jake is next to you for the session. Online, your photos, numbers and messages go straight to him, he adjusts the plan himself, and you get a live video call every fortnight.',
    img: `${R2}/cms/development/instagram-jake-with-ethan-lifts-2026-10-10-01.webp`, pos: '50% 26%', alt: 'Jake with his client Ethan after a win',
  },
]

// The line down the steps fills as the visitor scrolls, and the frame follows the step in reach.
export default function HomeSteps() {
  const flowRef = useRef(null)
  const [active, setActive] = useState(0)
  const phone = usePhone()
  const tablet = useTablet()
  // phones and tablets: each step carries its own photo, so the photo always sits with its step
  const inline = phone || tablet

  useEffect(() => {
    const flow = flowRef.current
    if (!flow) return undefined
    const items = [...flow.querySelectorAll('li')]
    let last = -1
    let lastP = -1
    return every(() => {
      const line = innerHeight * 0.55
      const r = flow.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (line - r.top) / Math.max(r.height, 1)))
      if (Math.abs(p - lastP) > 0.002) { lastP = p; flow.style.setProperty('--prog', p.toFixed(3)) }
      let next = 0
      items.forEach((li, i) => { if (li.getBoundingClientRect().top < line) next = i })
      if (next !== last) { last = next; setActive(next) }
    })
  }, [])

  return (
    <section className="home-how" data-tone="dark" aria-labelledby="home-how-title">
      <div className="home-how-pin">
        <h2 id="home-how-title" className="jd-display">You don&rsquo;t need to be fit to start.</h2>
        <p>We start from where you are today. Here&rsquo;s what happens after you reach out.</p>
        <FindYourFitLink className="jd-cta">Find Your Fit <span className="jd-arrow" aria-hidden="true" /></FindYourFitLink>
        {inline ? null : <div className="home-how-media">
          {STEPS.map((step, index) => (
            <Framed
              key={step.title}
              className={`home-how-shot${index === active ? ' is-on' : ''}`}
              src={step.img}
              alt={index === active ? step.alt : ''}
              style={{ objectPosition: step.pos }}
            />
          ))}
        </div>}
      </div>
      <ol className="home-how-flow" ref={flowRef}>
        {STEPS.map((step, index) => (
          <li key={step.title} className={index <= active ? 'is-reached' : undefined}>
            <span className="node" aria-hidden="true" />
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            {/* Phones and tablets: each step carries its own photo, which wipes in as the line reaches it */}
            {inline ? <Framed className="home-how-inline" src={step.img} alt={step.alt} style={{ objectPosition: step.pos }} /> : null}
          </li>
        ))}
      </ol>
    </section>
  )
}
