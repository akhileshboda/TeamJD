import { useContent } from '../../hooks/useContent'
import { roomOf, toneOf } from './path'

// The questions people ask about this service, with Jake's full answers from the CMS (Dashboard → FAQs).
// Home shows a line of each; the full answer lives here. Each service picks its questions by subject,
// then the two everyone asks; a question the CMS no longer has simply drops out.
const TOPICS = {
  'personal-training': [/personal training|local/i, /previous experience/i],
  'online-coaching': [/online coaching/i, /previous experience/i],
  'posing-only': [/posing/i, /federations/i],
  'competition-prep': [/competition preparation/i, /federations/i, /previous experience/i],
}
const EVERYONE = [/get started/i]

export default function ServiceQuestions({ id, service, tone }) {
  const { data: faqs } = useContent('faqs')
  const picks = [...(TOPICS[service.id] || []), ...EVERYONE]
  const questions = picks
    .map((re) => (faqs || []).find((f) => re.test(f.question)))
    .filter((f, i, all) => f && all.indexOf(f) === i)
  if (!questions.length) return null
  return (
    <section
      className={`svs-questions ${roomOf(tone)}`}
      data-tone={toneOf(tone)}
      style={{ '--act-bg': tone }}
      aria-labelledby={`${id}-title`}
      data-cms-section="faqs"
    >
      <h2 id={`${id}-title`} className="jd-display">What people ask about {service.name.toLowerCase()}.</h2>
      <div className="svs-questions-list">
        {questions.map((faq, i) => (
          <details key={faq.id || faq.question} open={i === 0}>
            <summary><span>{faq.question}</span><i aria-hidden="true" /></summary>
            <p>{String(faq.answer || '').replace(/\s*—\s*/g, ', ')}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
