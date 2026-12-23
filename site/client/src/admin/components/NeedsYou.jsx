import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import JourneyIcon from '../components/AdminIcon'
import { CONTENT_CHANGED_EVENT, answerRequest, getPending, getPlacements, getRequests } from '../api'
import { adminLinkFor } from '../links'
import { groupByPage, isWaiting, spotLink } from '../pagesModel'
import { useToast } from './Toasts'

// Home's first block: what the site is waiting on Jake for, as one short list.
// Requests from Akhil come first (each answered in place), then saved drafts the
// site doesn't show yet, then the pages whose photo spots still show the site's
// built-in photo. Everything is derived from the store except the requests.

export const COLLECTION_NAMES = { results: 'Results', services: 'Services and prices', faqs: 'Questions' }
const dateOnly = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })

function load() {
  return Promise.all([getRequests(), getPending(), getPlacements()]).then(([requests, pending, placements]) => ({
    requests: requests.items.filter((item) => !item.answer),
    lastChangeAt: requests.lastChangeAt,
    pending,
    pages: groupByPage(placements.slots),
  }))
}

export function RequestRow({ item, onAnswered }) {
  const [noting, setNoting] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const noteId = useId()
  const toast = useToast()

  const answer = async (kind) => {
    setBusy(true)
    setError('')
    try {
      await answerRequest(item.id, kind, note)
      toast({ scope: 'needs', tone: 'notice', text: kind === 'approved' ? 'Approved. Akhil can see your answer.' : 'Note sent. Akhil can see it.' })
      onAnswered()
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <li className="jd-needs-row jd-needs-request">
      <div className="jd-needs-what">
        <p className="jd-needs-text">{item.text}</p>
        {item.page && <p className="jd-needs-where">{item.page}</p>}
      </div>
      <div className="jd-needs-actions">
        <button type="button" className="jd-admin-button jd-admin-button--primary jd-admin-button--sm" disabled={busy} onClick={() => answer('approved')}>
          Approve
        </button>
        <button type="button" className="jd-admin-button jd-admin-button--quiet jd-admin-button--sm" aria-expanded={noting}
          aria-controls={noting ? noteId : undefined} onClick={() => setNoting(!noting)}>
          Add a note
        </button>
      </div>
      {noting && (
        <form id={noteId} className="jd-needs-note" onSubmit={(event) => { event.preventDefault(); answer('note') }}>
          <label className="visually-hidden" htmlFor={`${noteId}-text`}>Your note for Akhil</label>
          <textarea id={`${noteId}-text`} className="jd-input" rows={2} maxLength={600} value={note} placeholder="Your note for Akhil"
            onChange={(event) => setNote(event.target.value)} autoFocus />
          <button type="submit" className="jd-admin-button jd-admin-button--sm" disabled={busy || !note.trim()}>Send note</button>
        </form>
      )}
      {error && <p className="jd-needs-error" role="alert">{error}</p>}
    </li>
  )
}

export function LinkRow({ text, where, to, action }) {
  return (
    <li className="jd-needs-row">
      <div className="jd-needs-what">
        <p className="jd-needs-text">{text}</p>
        {where && <p className="jd-needs-where">{where}</p>}
      </div>
      <div className="jd-needs-actions">
        <Link className="jd-admin-button jd-admin-button--sm" to={to}>
          {action}
          <JourneyIcon name="arrowRight" size={14} />
        </Link>
      </div>
    </li>
  )
}

function Group({ title, count, children }) {
  const id = useId()
  return (
    <section className="jd-needs-group" aria-labelledby={id}>
      <h2 id={id} className="jd-needs-group-title">
        {title}
        <span className="jd-needs-group-count">{count}</span>
      </h2>
      <ul className="jd-needs-list">{children}</ul>
    </section>
  )
}

export function placementWhere(item, pages) {
  const page = pages.find((entry) => entry.slots.some((slot) => slot.id === item.id))
  return page ? `Photo on ${page.name}` : 'Photo'
}

export default function NeedsYou() {
  const titleId = useId()
  const rootRef = useRef(null)
  const [state, setState] = useState({ status: 'loading' })

  const refresh = useCallback(() => load()
    .then((data) => setState({ status: 'ready', data }))
    .catch((error) => setState({ status: 'error', error: error.message })), [])

  // An answered request leaves the list, so the keyboard moves on to the next
  // one (or the list's heading when it was the last), never back to the page top.
  const answered = (index) => refresh().then(() => requestAnimationFrame(() => {
    const root = rootRef.current
    const next = root?.querySelectorAll('.jd-needs-request .jd-admin-button--primary')[index]
    ;(next || root?.querySelector('h1'))?.focus()
  }))

  useEffect(() => {
    refresh()
    window.addEventListener(CONTENT_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(CONTENT_CHANGED_EVENT, refresh)
  }, [refresh])

  const data = state.data
  const photoPages = data ? data.pages.map((page) => ({ page, waiting: page.slots.filter(isWaiting) })).filter((entry) => entry.waiting.length) : []
  const spotsWaiting = photoPages.reduce((sum, entry) => sum + entry.waiting.length, 0)
  const total = data ? data.requests.length + data.pending.length + spotsWaiting : 0

  return (
    <section ref={rootRef} className="jd-needs" aria-labelledby={titleId} aria-busy={state.status === 'loading' || undefined}>
      <div className="jd-needs-head">
        <h1 id={titleId} className="jd-page-title" tabIndex={-1}>Needs you</h1>
        {data && total > 0 && (
          <p className="jd-needs-total">
            <span className="jd-needs-number">{total}</span>
            <span>{total === 1 ? 'thing the site is waiting on' : 'things the site is waiting on'}</span>
          </p>
        )}
      </div>

      {state.status === 'loading' && (
        <div role="status" aria-label="Loading what needs you">
        <ul className="jd-needs-list">
          {[0, 1, 2, 3].map((row) => (
            <li key={row} className="jd-needs-row">
              <div className="jd-needs-what">
                <p className="jd-needs-text"><span className="jd-skeleton jd-skeleton-text">Seven photo spots on a page</span></p>
                <p className="jd-needs-where"><span className="jd-skeleton jd-skeleton-text">Page name</span></p>
              </div>
            </li>
          ))}
        </ul>
        </div>
      )}

      {state.status === 'error' && (
        <div className="jd-needs-problem" role="alert">
          <p>{state.error}</p>
          <button type="button" className="jd-admin-button jd-admin-button--sm" onClick={() => { setState({ status: 'loading' }); refresh() }}>Try again</button>
        </div>
      )}

      {data && total === 0 && (
        <div className="jd-needs-done">
          <JourneyIcon name="check" size={20} />
          <p>
            <strong>Nothing waiting on you.</strong>
            {data.lastChangeAt && <span> Last change {dateOnly.format(new Date(data.lastChangeAt))}.</span>}
          </p>
        </div>
      )}

      {data && total > 0 && (
        <div className="jd-needs-groups">
          {data.requests.length > 0 && (
            <Group title="Akhil is asking" count={data.requests.length}>
              {data.requests.map((item, index) => <RequestRow key={item.id} item={item} onAnswered={() => answered(index)} />)}
            </Group>
          )}
          {data.pending.length > 0 && (
            <Group title="Saved, not published yet" count={data.pending.length}>
              {data.pending.map((item) => (
                <LinkRow key={`${item.collection}:${item.id}`} text={item.title}
                  where={item.collection === 'placements' ? placementWhere(item, data.pages) : COLLECTION_NAMES[item.collection] || item.collection}
                  to={adminLinkFor(item.collection, item.id)} action="Review" />
              ))}
            </Group>
          )}
          {photoPages.length > 0 && (
            <Group title="Photo spots still showing the built-in photo" count={spotsWaiting}>
              {photoPages.map(({ page, waiting }) => (
                <LinkRow key={page.key} text={page.name}
                  where={`${waiting.length} of ${page.slots.length} ${page.slots.length === 1 ? 'spot' : 'spots'}`}
                  to={spotLink(page, waiting[0])} action="Add photos" />
              ))}
            </Group>
          )}
        </div>
      )}
    </section>
  )
}
