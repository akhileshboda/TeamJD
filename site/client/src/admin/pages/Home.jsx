import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/AdminIcon'
import { CONTENT_CHANGED_EVENT, getOverview, getPlacements, getRequests, getStats } from '../api'
import { RequestRow } from '../components/NeedsYou'
import { adminLinkFor } from '../links'
import { groupByPage } from '../pagesModel'
import '../home-dashboard.css'

// Home is a site home (docs/redesign/CMS-SPEC.md): what is on the site and its state.
// 1. The graphite lead card: results live, the first result's photo, Add a result.
// 2. Last 30 days: visits, the top source, one proportional bar of sources.
// 3. Your service pages: one card per service with its result photos, counts and gaps.
// 4. Three link rows: Questions, Photos, Contact and booking links.
// Every number and name is read from live content or the visit counter.

const number = new Intl.NumberFormat('en-AU')
const plural = (count, one, many = `${one}s`) => (count === 1 ? one : many)
const THUMBS = 4

function load() {
  return Promise.all([
    getOverview(),
    getStats('30d').catch(() => null),
    getPlacements().catch(() => ({ slots: [] })),
    getRequests().catch(() => ({ items: [] })),
  ]).then(([overview, stats, placements, requests]) => ({
    ...overview,
    stats,
    pages: groupByPage(placements.slots || []),
    requests: (requests.items || []).filter((item) => !item.answer),
  }))
}

function AddResult({ className = '' }) {
  return (
    <Link className={`jd-hub-btn jd-hub-btn--primary ${className}`} to="/admin/results" state={{ create: true }}>
      <Icon name="plus" size={14} />Add a result
    </Link>
  )
}

function Lead({ results }) {
  const first = results[0]
  const photo = results.find((row) => row.image)
  return (
    <section className={`jd-hub-card jd-hub-lead${photo ? '' : ' is-bare'}`} aria-labelledby="jd-hub-lead-title">
      <h2 id="jd-hub-lead-title" className="jd-hub-card-title">Results</h2>
      <p className="jd-hub-big">{number.format(results.length)}</p>
      <p className="jd-hub-say">{results.length === 1 ? 'client result live on the site' : 'client results live on the site'}</p>
      {first && <p className="jd-hub-sub">First on the Results page: {first.client}</p>}
      <AddResult />
      {photo && <img src={photo.image} alt="" />}
    </section>
  )
}

const dayFormat = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' })
// "Counted from" while the count is younger than the two periods it compares.
function enquiryNote({ current, previous, since }) {
  const start = since ? new Date(`${since}T00:00:00Z`) : null
  const young = start && Date.now() - start.getTime() < 60 * 86400000
  if (young && !previous) return `Counted from ${dayFormat.format(start)}`
  return `${number.format(previous)} in the 30 days before`
}

function Numbers({ stats }) {
  const head = (
    <h2 className="jd-hub-card-title">
      <span id="jd-hub-nums-title">Last 30 days</span>
      <Link className="jd-hub-link" to="/admin/numbers">Site numbers</Link>
    </h2>
  )
  if (!stats) {
    return (
      <section className="jd-hub-card jd-hub-nums" aria-labelledby="jd-hub-nums-title">
        {head}
        <p className="jd-hub-quiet">Visit numbers aren’t available right now.</p>
      </section>
    )
  }
  const enquiries = stats.enquiries
  const visits = stats.current.visits
  const before = stats.previous.visits
  const sources = stats.sources.filter((item) => item.count > 0)
  const top = sources[0]
  const named = sources.slice(0, 3)
  const others = sources.slice(3).reduce((sum, item) => sum + item.count, 0)
  return (
    <section className="jd-hub-card jd-hub-nums" aria-labelledby="jd-hub-nums-title">
      {head}
      <div className="jd-hub-seg">
        <div>
          <span className="jd-hub-n">{number.format(visits)}</span>
          <b>Visits</b>
          <em>{before ? `${number.format(before)} in the 30 days before` : 'None counted in the 30 days before'}</em>
        </div>
        {top && (
          <div>
            <span className="jd-hub-n">{number.format(top.count)}</span>
            <b>From {top.source}</b>
            <em>The biggest source</em>
          </div>
        )}
        {enquiries && (
          <div>
            <span className="jd-hub-n">{number.format(enquiries.current)}</span>
            <b>{enquiries.current === 1 ? 'Enquiry' : 'Enquiries'}</b>
            <em>{enquiryNote(enquiries)}</em>
          </div>
        )}
      </div>
      {sources.length > 0 && (
        <>
          <div className="jd-hub-split" aria-hidden="true">
            {sources.map((item) => <u key={item.source} style={{ flex: item.count }} />)}
          </div>
          <p className="jd-hub-splitkey">
            <span className="visually-hidden">Visits by source: </span>
            {named.map((item) => (
              <span key={item.source} style={{ '--source-count': item.count }}><b>{item.source}</b> {number.format(item.count)}</span>
            ))}
            {others > 0 && <span style={{ '--source-count': others }}>Others {number.format(others)}</span>}
          </p>
        </>
      )}
    </section>
  )
}

function serviceFacts(service) {
  const facts = [{
    label: 'Client results',
    value: service.live ? number.format(service.live) : 'None yet',
    gap: !service.live,
  }]
  if (service.live) facts.push({ label: 'With the client’s words', value: number.format(service.withWords), gap: !service.withWords })
  const listsFederations = service.federations.length > 0 || service.id === 'competition-prep'
  if (listsFederations) {
    facts.push({ label: 'Federations', value: service.federations.length ? `${service.federations.length} listed` : 'None listed', gap: !service.federations.length })
  } else if (typeof service.included === 'number') {
    facts.push({ label: 'What’s included', value: `${service.included} ${plural(service.included, 'thing')}`, gap: !service.included })
  }
  return facts
}

// One line for phones, where the facts list is hidden.
function serviceSummary(service) {
  if (!service.live) return 'No client results yet'
  const parts = [`${service.live} ${plural(service.live, 'result')}`]
  if (service.id === 'competition-prep' && !service.federations.length) parts.push('no federations listed')
  else if (!service.withWords) parts.push('none with the client’s words')
  else parts.push(`${service.withWords} with the client’s words`)
  return parts.join(' · ')
}

export function ServiceCard({ service, results, price, onOpen }) {
  const own = results.filter((row) => (row.serviceId ? row.serviceId === service.id : row.service === service.name))
  const photos = own.filter((row) => row.image)
  const shown = photos.slice(0, THUMBS)
  const more = own.length - shown.length
  const to = adminLinkFor('services', service.id)
  const gap = !service.live
  return (
    <section className={`jd-hub-card jd-hub-svc${gap ? ' is-gap' : ''}`} aria-label={service.name}>
      <h3 className="jd-hub-svc-name">
        <Link to={to} onClick={onOpen}>{service.name}</Link>
        <Icon name="arrowRight" size={16} className="jd-hub-chev" />
      </h3>
      <p className="jd-hub-sum">{serviceSummary(service)}</p>
      <div className="jd-hub-th">
        {gap ? (
          <Link to="/admin/results" state={{ create: true }}><Icon name="plus" size={13} />Add the first result</Link>
        ) : (
          <>
            {shown.map((row) => <img key={row.id} src={row.image} alt="" loading="lazy" />)}
            {more > 0 && <span>+{more}</span>}
          </>
        )}
      </div>
      {price && <p className="jd-service-card-price">{price}</p>}
      <dl>
        {serviceFacts(service).map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd className={fact.gap ? 'is-gap' : undefined}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <Link className="jd-hub-btn" to={to} onClick={onOpen}>Edit this page</Link>
    </section>
  )
}

function MoreRow({ to, title, note }) {
  return (
    <Link className="jd-hub-card jd-hub-more" to={to}>
      <span>{title}<em>{note}</em></span>
      <Icon name="arrowRight" size={16} />
    </Link>
  )
}

function Skeleton() {
  return (
    <div className="jd-hub-grid" role="status" aria-label="Loading your dashboard">
      <div className="jd-hub-card jd-hub-lead jd-hub-skel" />
      <div className="jd-hub-card jd-hub-nums jd-hub-skel" />
      {Array.from({ length: 4 }, (_, index) => <div key={index} className="jd-hub-card jd-hub-svc jd-hub-skel" />)}
    </div>
  )
}

export default function Home() {
  const [state, setState] = useState({ status: 'loading' })

  const refresh = useCallback(() => load()
    .then((data) => setState({ status: 'ready', data }))
    .catch((error) => setState({ status: 'error', error: error.message })), [])

  useEffect(() => {
    refresh()
    window.addEventListener(CONTENT_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(CONTENT_CHANGED_EVENT, refresh)
  }, [refresh])

  const data = state.data
  const pageNames = data ? data.pages.map((page) => page.name).filter(Boolean) : []

  return (
    <div className="jd-hub" aria-busy={state.status === 'loading' || undefined}>
      <header className="jd-hub-head">
        <h1 className="jd-hub-title" tabIndex={-1}>Home</h1>
        <AddResult className="jd-hub-head-add" />
      </header>

      {state.status === 'loading' && <Skeleton />}

      {state.status === 'error' && (
        <div className="jd-hub-card jd-hub-problem" role="alert">
          <p>{state.error}</p>
          <button type="button" className="jd-hub-btn" onClick={() => { setState({ status: 'loading' }); refresh() }}>Try again</button>
        </div>
      )}

      {data && (
        // jd-dash-grid stays as an alias: the layout-audit scenarios wait for it.
        <div className="jd-hub-grid jd-dash-grid">
          <Lead results={data.results} />
          <Numbers stats={data.stats} />

          {data.requests.length > 0 && (
            <section className="jd-hub-card jd-hub-asks" aria-labelledby="jd-hub-asks-title">
              <h2 id="jd-hub-asks-title" className="jd-hub-card-title">Akhil is asking</h2>
              <ul className="jd-needs-list">
                {data.requests.map((item) => <RequestRow key={item.id} item={item} onAnswered={refresh} />)}
              </ul>
            </section>
          )}

          <h2 className="jd-hub-h3">
            <span>Your service pages</span>
            <Link className="jd-hub-link" to="/admin/services">Services and prices</Link>
          </h2>
          {data.services.length === 0 ? (
            <section className="jd-hub-card jd-hub-empty">
              <p>No service pages are live yet.</p>
              <Link className="jd-hub-btn" to="/admin/services">Open Services and prices</Link>
            </section>
          ) : (
            data.services.map((service) => <ServiceCard key={service.id} service={service} results={data.results} />)
          )}

          <MoreRow
            to="/admin/faqs"
            title="Questions people ask"
            note={typeof data.faqs === 'number' ? `${number.format(data.faqs)} on the site` : 'On the site'}
          />
          <MoreRow
            to="/admin/pages"
            title="Photos on each page"
            note={pageNames.length ? pageNames.slice(0, 3).join(', ') : 'Every page'}
          />
          <MoreRow to="/admin/settings" title="Contact and booking links" note="Settings" />
        </div>
      )}
    </div>
  )
}
