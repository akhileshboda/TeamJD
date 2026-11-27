import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import Framed from '../home/Framed'
import { roomOf } from './path'

const MAX = 5

// This service's own clients, from the CMS results. The public results name their service in
// `location` (the server writes it from the result's serviceId), so that is what we match on.
// Featured results lead, in the order Jake set.
export function serviceResults(results = [], service) {
  if (!service) return []
  const mine = results.filter((result) => result.location === service.name && result.src && result.name)
  return [...mine.filter((r) => r.featured), ...mine.filter((r) => !r.featured)].slice(0, MAX)
}

// How Jake framed the result photo in the dashboard: whole (contain) or filling the frame at his focus.
function resultStyle(result) {
  const p = result.presentation
  const focus = p?.focus ? `${p.focus.x}% ${p.focus.y}%` : '50% 30%'
  return { objectFit: p?.fit === 'contain' ? 'contain' : 'cover', objectPosition: focus }
}

// A result's line as one sentence: Jake's own punctuation when it has some, a full stop when not.
const sentence = (text) => (/[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`)

// Each result opens its full story on the Results page.
function ResultLink({ service, result, children, ...rest }) {
  return (
    <Link
      to={`/results?view=${encodeURIComponent(result.id)}`}
      aria-label={`${result.name}: the full story`}
      data-analytics-event="result_open"
      data-analytics-location={`service_${service.id}_proof`}
      data-analytics-id={result.id}
      {...rest}
    >
      {children}
    </Link>
  )
}

// Tablets and phones get the proof as a row you swipe, so it carries no scroll beats there.
const STACKED = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 1024px)') : null
function useStacked() {
  return useSyncExternalStore(
    (onChange) => { STACKED?.addEventListener('change', onChange); return () => STACKED?.removeEventListener('change', onChange) },
    () => Boolean(STACKED?.matches),
    () => false,
  )
}

// Act 3 (SERVICE-DETAIL-BRIEF.md): proof, the result stepper. On desktop the act pins and steps through
// one client at a time: the photo changes in the frame while their line from the CMS rises beside it.
// The page hides this act when the service has no results.
export default function ServiceProof({ service, step, tone, results }) {
  const stacked = useStacked()
  if (!results.length) return null
  const unit = 1 / results.length
  const beat = (i) => (stacked ? undefined : `${Math.max(0, i * unit - 0.02).toFixed(3)} ${i === results.length - 1 ? 1 : ((i + 1) * unit + 0.02).toFixed(3)}`)
  return (
    <section
      className={`act svd-proof-act ${roomOf(tone)}`}
      data-act={stacked ? undefined : ''}
      data-stage="none"
      data-span={(results.length * 0.85 + 1).toFixed(2)}
      data-tone="dark"
      style={{ '--act-bg': tone }}
      data-cms-section="results"
      aria-labelledby="svd-proof-title"
    >
      <div className="stage svd-proof">
        <div className="svd-proof-head">
          <h2 id="svd-proof-title" className="jd-display">{step.proof}</h2>
          <Link className="jd-link" to="/results">Every client&rsquo;s story</Link>
        </div>
        {stacked ? (
          <ol className="svd-proof-row">
            {results.map((result) => (
              <li key={result.id}>
                <ResultLink service={service} result={result} className="svd-proof-pic">
                  <Framed src={result.src} alt={result.alt || ''} style={resultStyle(result)} />
                </ResultLink>
                <p className="jd-display">{sentence(result.name)}</p>
                {result.caption ? <span>{result.caption}</span> : null}
              </li>
            ))}
          </ol>
        ) : (
          <>
            <div className="svd-proof-frame">
              {results.map((result, i) => (
                <ResultLink key={result.id} service={service} result={result} className="svd-proof-pic beat" data-beat={beat(i)}>
                  <Framed src={result.src} alt={result.alt || ''} style={resultStyle(result)} />
                </ResultLink>
              ))}
            </div>
            <ol className="svd-proof-lines">
              {results.map((result, i) => (
                <li key={result.id} className="svd-proof-line beat" data-beat={beat(i)}>
                  <p className="jd-display">{sentence(result.name)}</p>
                  {result.caption ? <span>{result.caption}</span> : null}
                </li>
              ))}
            </ol>
          </>
        )}
        {stacked ? null : (
          <div className="svd-proof-ticks" aria-hidden="true">
            {results.map((result, i) => <i key={result.id} className="beat" data-beat={beat(i)} />)}
          </div>
        )}
      </div>
    </section>
  )
}
