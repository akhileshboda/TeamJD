import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { RESULT_AUDIENCE_LABELS, RESULT_CATEGORY_LABELS, resultAudience } from '../../utils/resultsLibrary'
import Icon from './AdminIcon'
import { bulkAction, createItem, getResultFacts, listItems } from '../api'
import { rememberListPosition, takeListScroll } from '../listReturn'
import { BULK_ACTIONS, bulkMessage, counted } from './CollectionList'
import ListToolbar from './ListToolbar'
import { useToast } from './Toasts'
import { ConfirmDialog, hasUnpublishedChanges, isLive } from './ui'

// Results as photo cards grouped by service (CMS-SPEC.md, Detail screens;
// approved/cms-results.html), under the list toolbar: status, search, Filter (who
// it's for, category, service) and Select, which carries the bulk actions.

const NEW_RESULT = { category: 'competition', audience: 'competitor', serviceId: 'competition-prep' }
const NO_SERVICE = 'none'
const LONG_PRESS_MS = 500
const STATUSES = [
  { id: '', label: 'All', match: () => true },
  { id: 'live', label: 'Live', match: (row) => isLive(row.status) },
  { id: 'off', label: 'Off the site', match: (row) => !isLive(row.status) },
  { id: 'changes', label: 'Unpublished changes', match: (row) => hasUnpublishedChanges(row.status), onlyWhenSome: true },
]
// The bulk actions in the toolbar's words.
export const ACTION_LABELS = { goLive: 'Go live', publishChanges: 'Publish changes', takeOffline: 'Take off the site', delete: 'Delete' }

// "Maxine, Miss Bikini State Champion" reads as a name over what they achieved.
function nameParts(row) {
  const line = row.subtitle || row.title || 'Untitled result'
  const comma = line.indexOf(', ')
  return comma > 0 && comma < 28 ? [line.slice(0, comma), line.slice(comma + 2)] : [line, '']
}

// A card's "more" menu (desktop hover): Open, Take off or Put on the site, Delete.
function CardMenu({ row, onAction }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const close = (event) => !root.current?.contains(event.target) && setOpen(false)
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const live = isLive(row.status)
  return (
    <span className={`jd-rcard-more${open ? ' is-open' : ''}`} ref={root}>
      <button type="button" aria-label={`More for ${row.subtitle || row.title}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="more" size={18} />
      </button>
      {open && (
        <span className="jd-rcard-menu" role="menu">
          <Link role="menuitem" to={row.id}>Open</Link>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onAction(live ? 'takeOffline' : 'goLive', row) }}>
            {live ? 'Take off the site' : 'Put on the site'}
          </button>
          <button type="button" role="menuitem" className="is-danger" onClick={() => { setOpen(false); onAction('delete', row) }}>Delete</button>
        </span>
      )}
    </span>
  )
}

function ResultCard({ row, selecting, selected, onSelect, onStartSelect, onOpen, onAction }) {
  const [name, achieved] = nameParts(row)
  const off = !isLive(row.status)
  const press = useRef(null)
  const pressed = useRef(false)
  const photo = (
    <span className="jd-rcard-photo">
      {row.thumbnail ? <img src={row.thumbnail} alt="" loading="lazy" draggable={false} /> : <Icon name="image" size={22} />}
      {off
        ? <span className="jd-rcard-chip is-off">Off the site</span>
        : !row.hasWords && <span className="jd-rcard-chip is-gap">No words yet</span>}
      {hasUnpublishedChanges(row.status) && <span className="jd-rcard-chip is-changes">Changes not live</span>}
      {selecting && <span className={`jd-rcard-check${selected ? ' is-on' : ''}`} aria-hidden="true"><Icon name="check" size={14} /></span>}
    </span>
  )
  const text = (
    <>
      <span className="jd-rcard-name">{name}</span>
      {achieved && <span className="jd-rcard-what">{achieved}</span>}
    </>
  )
  if (selecting) {
    return (
      <li>
        <button type="button" className={`jd-rcard${selected ? ' is-selected' : ''}`} aria-pressed={selected}
          aria-label={`Select ${row.subtitle || row.title}`} onClick={() => onSelect(row.id, !selected)}>
          {photo}{text}
        </button>
      </li>
    )
  }
  // A long press (phones) enters select mode with this card chosen.
  const startPress = (event) => {
    if (event.pointerType === 'mouse') return
    pressed.current = false
    press.current = setTimeout(() => {
      pressed.current = true
      onStartSelect(row.id)
    }, LONG_PRESS_MS)
  }
  const endPress = () => clearTimeout(press.current)
  return (
    <li className="jd-rcard-item">
      <Link className="jd-rcard" to={row.id}
        onClick={(event) => { if (pressed.current) event.preventDefault(); else onOpen() }}
        onPointerDown={startPress} onPointerUp={endPress} onPointerLeave={endPress} onPointerCancel={endPress}
        onContextMenu={(event) => pressed.current && event.preventDefault()}>
        {photo}{text}
      </Link>
      {/* Desktop hover: a check circle that starts selecting, and the more menu. */}
      <button type="button" className="jd-rcard-hover-check" aria-label={`Select ${row.subtitle || row.title}`} onClick={() => onStartSelect(row.id)} />
      <CardMenu row={row} onAction={onAction} />
    </li>
  )
}

export default function ResultsList() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const notify = useCallback((message) => toast({ ...message, scope: 'list:results' }), [toast])
  const [params, setParams] = useSearchParams()
  const [rows, setRows] = useState(null)
  const [services, setServices] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [selecting, setSelecting] = useState(false)
  const [selected, setSelected] = useState(() => new Set())
  const [confirmBulk, setConfirmBulk] = useState(null)
  const restored = useRef(false)

  const load = useCallback(() => Promise.all([listItems('results'), getResultFacts(), listItems('services').catch(() => [])])
    .then(([items, facts, serviceItems]) => {
      const byId = new Map(facts.map((fact) => [fact.id, fact]))
      setRows(items.map((item) => ({ ...item, serviceId: byId.get(item.id)?.serviceId || null, hasWords: Boolean(byId.get(item.id)?.hasWords) })))
      setServices(serviceItems.map((service) => ({ id: service.id, name: service.title })))
      setError('')
    })
    .catch((failure) => setError(failure.message)), [])

  useEffect(() => { load() }, [load])

  // Back from a result: return to where the list was.
  useEffect(() => {
    if (!rows || restored.current) return
    restored.current = true
    const scrollY = takeListScroll('results')
    if (scrollY !== null) window.scrollTo({ top: scrollY, behavior: 'instant' })
  }, [rows])
  const rememberPosition = () => rememberListPosition('results')

  const createNew = async (draft = NEW_RESULT) => {
    setBusy(true)
    try {
      const created = await createItem('results', draft)
      rememberPosition()
      navigate(created.id)
    } catch (failure) {
      notify({ tone: 'error', text: failure.message })
      setBusy(false)
    }
  }

  // "Add a result" elsewhere opens here with { create: true }: start one straight away.
  // The state is cleared first, so a reload or Back never creates a second.
  const wantsCreate = Boolean(location.state?.create)
  useEffect(() => {
    if (!wantsCreate) return
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    const serviceId = location.state?.serviceId
    createNew(serviceId ? { ...NEW_RESULT, serviceId } : NEW_RESULT)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsCreate])

  // Status, search and filters live in the URL, so a refresh or Back keeps them.
  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const status = params.get('status') || ''
  const rawQuery = params.get('q') || ''
  const query = rawQuery.trim().toLowerCase()

  const known = useMemo(() => new Set(services.map((service) => service.id)), [services])
  const serviceOf = useCallback((row) => (row.serviceId && known.has(row.serviceId) ? row.serviceId : NO_SERVICE), [known])

  const filters = useMemo(() => [
    { key: 'audience', label: 'Who it’s for', options: Object.entries(RESULT_AUDIENCE_LABELS).map(([value, label]) => ({ value, label })), match: (row, value) => resultAudience(row) === value },
    { key: 'category', label: 'Category', options: Object.entries(RESULT_CATEGORY_LABELS).map(([value, label]) => ({ value, label })), match: (row, value) => row.category === value },
    { key: 'service', label: 'Service', options: [...services.map((service) => ({ value: service.id, label: service.name })), { value: NO_SERVICE, label: 'Not on a service page' }], match: (row, value) => serviceOf(row) === value },
  ], [services, serviceOf])
  const values = Object.fromEntries(filters.map((filter) => [filter.key, params.get(filter.key) || '']))

  const statusMatch = (STATUSES.find((item) => item.id === status) || STATUSES[0]).match
  const visible = (rows || []).filter((row) => (
    statusMatch(row)
    && filters.every((filter) => !values[filter.key] || filter.match(row, values[filter.key]))
    && (!query || `${row.title} ${row.subtitle || ''}`.toLowerCase().includes(query))
  ))
  const narrowed = Boolean(query || status || filters.some((filter) => values[filter.key]))

  // Groups in the order of the services, then results on no service page. A group's
  // count line covers all its results, off the site too.
  const groups = !rows ? [] : [...services.map((service) => ({ id: service.id, name: service.name })), { id: NO_SERVICE, name: 'Not on a service page' }]
    .map((group) => ({ ...group, all: rows.filter((row) => serviceOf(row) === group.id), shown: visible.filter((row) => serviceOf(row) === group.id) }))
    .filter((group) => (narrowed ? group.shown.length > 0 : group.id !== NO_SERVICE || group.all.length > 0))

  const statuses = rows ? STATUSES
    .map((item) => ({ ...item, count: rows.filter(item.match).length }))
    .filter((item) => !item.onlyWhenSome || item.count > 0 || status === item.id) : []

  const chosen = visible.filter((row) => selected.has(row.id))
  const select = (id, on) => setSelected((current) => {
    const next = new Set(current)
    if (on) next.add(id)
    else next.delete(id)
    return next
  })
  const startSelect = (id) => {
    setSelecting(true)
    setSelected(new Set([id]))
  }
  const stopSelecting = () => {
    setSelecting(false)
    setSelected(new Set())
  }
  const runBulk = async (action) => {
    setBusy(true)
    try {
      const outcome = await bulkAction('results', action.server, action.rows.map((row) => row.id))
      notify(bulkMessage(action, outcome, rows, 'result'))
      setSelected(new Set())
      await load()
    } catch (failure) {
      notify({ tone: 'error', text: failure.message })
    } finally {
      setBusy(false)
      setConfirmBulk(null)
    }
  }
  const askBulk = (action) => (action.confirm ? setConfirmBulk(action) : runBulk(action))
  const bulkActions = BULK_ACTIONS
    .map((action) => ({ ...action, rows: chosen.filter(action.applies) }))
    .filter((action) => action.rows.length > 0)
  // The card menu runs one action on one result, through the same path.
  const cardAction = (key, row) => askBulk({ ...BULK_ACTIONS.find((action) => action.key === key), rows: [row] })

  const live = rows ? rows.filter((row) => isLive(row.status)).length : 0

  return (
    <div className={`jd-results${selecting ? ' is-selecting' : ''}`}>
      <div className="jd-list-head jd-results-head">
        <div className="jd-results-title">
          <h1 className="jd-page-title">Results</h1>
          {rows && <p className="jd-results-count">{live} live on the site</p>}
        </div>
        <button type="button" className="jd-admin-button jd-admin-button--primary jd-results-add" onClick={() => createNew()} disabled={busy}>
          <Icon name="plus" size={16} />Add a result
        </button>
      </div>

      {error && (
        <div className="jd-admin-error jd-admin-error--retry" role="alert">
          <p>{error}</p>
          <button type="button" className="jd-admin-button jd-admin-button--sm" onClick={() => { setError(''); load() }}>Try again</button>
        </div>
      )}

      {!rows && !error && <div className="jd-results-skeleton" role="status" aria-label="Loading">{Array.from({ length: 8 }, (_, index) => <span key={index} />)}</div>}

      {rows && rows.length === 0 && (
        <div className="jd-results-empty">
          <p>No results yet.</p>
          <button type="button" className="jd-admin-button jd-admin-button--primary" onClick={() => createNew()} disabled={busy}>Add the first result</button>
        </div>
      )}

      {rows && rows.length > 0 && (
        <>
          <ListToolbar
            label="Results controls"
            statuses={statuses}
            status={status}
            onStatus={(id) => setParam('status', id)}
            search={{ value: rawQuery, onChange: (value) => setParam('q', value), placeholder: 'Search results' }}
            filters={filters}
            values={values}
            onFilter={setParam}
            onClearAll={() => setParams({}, { replace: true })}
            shown={visible.length}
            total={rows.length}
            select={{
              active: selecting,
              onToggle: (on) => (on ? setSelecting(true) : stopSelecting()),
              count: chosen.length,
              total: visible.length,
              noun: 'result',
              onSelectAll: () => setSelected(new Set(visible.map((row) => row.id))),
              actions: busy ? [] : bulkActions.map((action) => ({
                key: action.key,
                label: `${ACTION_LABELS[action.key]}${action.rows.length < chosen.length ? ` (${action.rows.length})` : ''}`,
                danger: action.key === 'delete',
                onClick: () => askBulk(action),
              })),
            }}
          />

          {groups.length === 0 && (
            <div className="jd-results-empty">
              <p>{query ? `No results match “${rawQuery}”.` : 'No results match these filters.'}</p>
              <button type="button" className="jd-admin-button" onClick={() => setParams({}, { replace: true })}>Clear all</button>
            </div>
          )}

          {groups.map((group) => {
            const words = group.all.filter((row) => row.hasWords).length
            const off = group.all.filter((row) => !isLive(row.status)).length
            const count = group.all.length
            return (
              <section key={group.id} className="jd-results-group" aria-labelledby={`jd-results-${group.id}`}>
                <h2 className="jd-results-group-title">
                  <span id={`jd-results-${group.id}`}>{group.name}</span>
                  <span className="jd-results-group-count">
                    {count === 0 ? 'No results yet' : (
                      <>
                        {counted(count, 'result')}
                        <span className="jd-results-group-note">
                          {` · ${words} with the client’s words${off ? ` · ${off} off the site` : ''}`}
                        </span>
                      </>
                    )}
                  </span>
                </h2>
                <ul className="jd-rgrid">
                  {group.shown.map((row) => (
                    <ResultCard key={row.id} row={row} selecting={selecting} selected={selected.has(row.id)} onSelect={select}
                      onStartSelect={startSelect} onOpen={rememberPosition} onAction={cardAction} />
                  ))}
                  {count === 0 && !selecting && !narrowed && (
                    <li>
                      <button type="button" className="jd-rcard-add" disabled={busy}
                        onClick={() => createNew({ ...NEW_RESULT, serviceId: group.id })}>
                        <Icon name="plus" size={16} />Add the first result
                      </button>
                    </li>
                  )}
                </ul>
              </section>
            )
          })}
        </>
      )}

      {confirmBulk && (
        <ConfirmDialog
          title={`${confirmBulk.key === 'delete' ? 'Delete' : 'Take'} ${counted(confirmBulk.rows.length, 'result')}${confirmBulk.key === 'delete' ? '' : ' off the site'}?`}
          confirmLabel={ACTION_LABELS[confirmBulk.key]}
          tone={confirmBulk.key === 'delete' ? 'danger' : 'primary'}
          busy={busy}
          onConfirm={() => runBulk(confirmBulk)}
          onCancel={() => setConfirmBulk(null)}
        >
          <p>{confirmBulk.key === 'delete'
            ? 'They are removed from the site and from your dashboard. This cannot be undone.'
            : 'They come off the site straight away. They stay here, and you can put them back at any time.'}</p>
        </ConfirmDialog>
      )}
    </div>
  )
}
