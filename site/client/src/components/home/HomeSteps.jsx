import { useEffect, useRef, useState } from 'react'
import FindYourFitLink from '../FindYourFitLink'
import { every } from '../../kit/clock.js'

// Facts from the CMS services and FAQs: the free 15-minute Calendly consult, the coaching app,
// fortnightly live video for online clients. The steps are type-led: no unrelated photo implies a call or plan.
const STEPS = [
  {
    title: 'Find Your Fit',
    body: 'Answer a few questions about what you want to change. It points you to the right kind of coaching, in person or online.',
  },
  {
    title: 'A free 15‑minute call',
    body: 'You talk to Jake, not a salesperson. Tell him where you’re starting from. Nobody is judging the starting point.',
  },
  {
    title: 'Your plan',
    body: 'Training and food built around your week, your gym and the food you actually eat, all in one coaching app.',
  },
  {
    title: 'Check-ins with Jake',
    body: 'In person, Jake is next to you for the session. Online, your photos, numbers and messages go straight to him, he adjusts the plan himself, and you get a live video call every fortnight.',
  },
]

// The line down the steps fills as the visitor scrolls.
export default function HomeSteps() {
  const flowRef = useRef(null)
  const [active, setActive] = useState(0)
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
      </div>
      <ol className="home-how-flow" ref={flowRef}>
        {STEPS.map((step, index) => (
          <li key={step.title} className={index <= active ? 'is-reached' : undefined}>
            <span className="node" aria-hidden="true" />
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
