import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { Link, useLocation, useNavigate, useResolvedPath, useSearchParams } from 'react-router-dom'
import JourneyIcon from '../components/AdminIcon'
import { bulkAction, createItem, getOverview, listItems, reorderItems } from '../api'
import { rememberListPosition, takeListScroll } from '../listReturn'
import { Chip, ConfirmDialog, hasUnpublishedChanges, isLive, LiveSwitch } from './ui'
import ListToolbar from './ListToolbar'
import { useToast } from './Toasts'

const STATUS_FILTERS = [
  { value: 'live', label: 'Live', match: isLive, needsSwitch: true },
  { value: 'offline', label: 'Off the site', match: (status) => !isLive(status), needsSwitch: true },
  { value: 'changes', label: 'Unpublished changes', match: hasUnpublishedChanges },
]

export const counted = (count, noun) => `${count} ${count === 1 ? noun : `${noun}s`}`

// Each bulk action applies only to the chosen rows it makes sense for (Go
// live to offline ones, and so on), and is offered only when there are some.
export const BULK_ACTIONS = [
  { key: 'goLive', label: 'Go live', server: 'publish', needsSwitch: true, applies: (row) => !isLive(row.status),
    done: (count, noun) => `${counted(count, noun)} ${count === 1 ? 'is' : 'are'} live now.` },
  { key: 'publishChanges', label: 'Publish changes', server: 'publish', applies: (row) => hasUnpublishedChanges(row.status),
    done: (count, noun) => `Published the changes to ${counted(count, noun)}.` },
  { key: 'takeOffline', label: 'Take offline', server: 'unpublish', needsSwitch: true, confirm: true, applies: (row) => isLive(row.status),
    done: (count, noun) => `${counted(count, noun)} ${count === 1 ? 'is' : 'are'} offline now.` },
  { key: 'delete', label: 'Delete', server: 'delete', needsDelete: true, confirm: true, applies: () => true,
    done: (count, noun) => `Deleted ${counted(count, noun)}.` },
]

const failureReason = (failure) => (failure.fields ? Object.values(failure.fields).join(' ') : failure.error)

export function bulkMessage(action, outcome, rows, noun) {
  const title = (id) => rows.find((row) => row.id === id)?.title || 'An item'
  const parts = []
  if (outcome.done.length) parts.push(action.done(outcome.done.length, noun))
  if (outcome.failed.length) {
    parts.push(`${outcome.failed.length} could not change: ${outcome.failed.map((item) => `${title(item.id)} (${failureReason(item)})`).join('; ')}`)
  }
  return { tone: outcome.failed.length ? 'error' : 'notice', text: parts.join(' ') }
}

// A refused Go live lists what is missing, and offers the editor with those
// fields already marked. Toasts show outside this page's routes, so the link
// is absolute.
function switchMessage(row, on, outcome, base) {
  const failure = outcome.failed[0]
  if (!failure) {
    return { tone: 'notice', text: on ? `“${row.title}” is live.` : `“${row.title}” is offline. Switch it back on any time.` }
  }
  return {
    tone: 'error',
    text: on ? `“${row.title}” cannot go live yet. ${failureReason(failure)}` : `“${row.title}” could not be taken offline. ${failure.error}`,
    action: { label: 'Open it', to: `${base}/${row.id}`, state: { fieldErrors: failure.fields } },
  }
}

function Row({ row, selecting, selected, onSelect, live, reordering, onMove, onGrab, onOpen, index, total, renderCard }) {
  return (
    <>
      {reordering ? (
        // Dragging starts only from the grip, so the rest of the row still scrolls
        // the page on a phone. The arrow buttons are the keyboard alternative.
        <span className="jd-row-grip" onPointerDown={onGrab}><JourneyIcon name="grip" size={18} /></span>
      ) : selecting && (
        <span className="jd-row-select">
          <label className="jd-row-check-hit">
            <input
              type="checkbox"
              className="jd-row-check"
              checked={selected}
              onChange={(event) => onSelect(row.id, event.target.checked)}
              aria-label={`Select ${row.title}`}
            />
          </label>
        </span>
      )}
      {renderCard && !reordering ? renderCard(row, onOpen) : (
        <span className="jd-row-main">
          {reordering ? (
            <span className="jd-row-title">{row.title}</span>
          ) : (
            <Link className="jd-row-title jd-row-link" to={row.id} onClick={onOpen}>{row.title}</Link>
          )}
          {row.subtitle && <span className="jd-row-subtitle">{row.subtitle}</span>}
        </span>
      )}
      {live && (
        <span className="jd-row-switch">
          <LiveSwitch on={isLive(row.status)} busy={live.busy} label={`Live: ${row.title}`} hideLabel onChange={live.onChange} />
        </span>
      )}
      {hasUnpublishedChanges(row.status) && <Chip kind="changes" />}
      {reordering && (
        <span className="jd-row-move">
          <button type="button" className="jd-admin-icon-button" data-move-row={row.id} data-dir="-1" disabled={index === 0} onClick={() => onMove(index, -1)} aria-label={`Move ${row.title} up`}>
            <JourneyIcon name="chevronDown" size={18} className="jd-flip" />
          </button>
          <button type="button" className="jd-admin-icon-button" data-move-row={row.id} data-dir="1" disabled={index === total - 1} onClick={() => onMove(index, 1)} aria-label={`Move ${row.title} down`}>
            <JourneyIcon name="chevronDown" size={18} />
          </button>
        </span>
      )}
    </>
  )
}

function ReorderRow({ row, ...rest }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={row} className="jd-simple-row" dragListener={false} dragControls={controls}>
      <Row row={row} reordering onGrab={(event) => controls.start(event)} {...rest} />
    </Reorder.Item>
  )
}

// A collection's list page: search, filters, bulk actions, reordering, and a
// button to add a new item. Filters live in the URL so a refresh keeps them.
// `reorderable` is false where the list keeps its own order (results, newest first).
export default function CollectionList({
  collection,
  title,
  noun,
  newDraft,
  renderCard,
  filters = [],
  emptyText,
  reorderHint,
  reorderable = true,
  canHide = true,
  canDelete = true,
}) {
  const navigate = useNavigate()
  const toast = useToast()
  const base = useResolvedPath('.').pathname.replace(/\/$/, '')
  const notify = useCallback((message) => toast({ ...message, scope: `list:${collection}` }), [toast, collection])
  const [params, setParams] = useSearchParams()
  const [overview, setOverview] = useState(null)
  const [selecting, setSelecting] = useState(false)
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [reordering, setReordering] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmBulk, setConfirmBulk] = useState(null)
  const [switching, setSwitching] = useState(null)
  const orderTimer = useRef(null)
  const pendingOrder = useRef(null)
  const restored = useRef(false)

  // Coming back from an item: once the rows are on the page, scroll to where
  // the list was when it was opened (it is empty before then, so it cannot scroll).
  useEffect(() => {
    if (!rows || restored.current) return
    restored.current = true
    const scrollY = takeListScroll(collection)
    // Effects run after the rows are in the page, so it is tall enough to scroll.
    if (scrollY !== null) window.scrollTo({ top: scrollY, behavior: 'instant' })
  }, [rows, collection])
  const rememberPosition = () => rememberListPosition(collection)

  const load = useCallback(() => Promise.all([listItems(collection), renderCard ? getOverview().catch(() => null) : null])
    .then(([items, data]) => {
      setOverview(data)
      setRows(items)
      setError('')
    })
    .catch((failure) => setError(failure.message)), [collection, renderCard])

  const sendOrder = useCallback(() => {
    clearTimeout(orderTimer.current)
    const ids = pendingOrder.current
    pendingOrder.current = null
    if (!ids) return undefined
    return reorderItems(collection, ids)
  }, [collection])

  // Leaving the page inside the save delay still sends the new order.
  useEffect(() => {
    load()
    return () => {
      sendOrder()?.catch(() => {})
    }
  }, [load, sendOrder])

  const query = renderCard ? '' : params.get('q') || ''
  const statusFilters = STATUS_FILTERS.filter((option) => (canHide || !option.needsSwitch)
    && (option.value !== 'changes' || rows?.some((row) => option.match(row.status))))
  const statusFilter = statusFilters.find((option) => option.value === params.get('status'))
  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const visible = useMemo(() => {
    if (!rows) return []
    const needle = query.trim().toLowerCase()
    return rows.filter((row) => (
      (!statusFilter || statusFilter.match(row.status))
      && filters.every((filter) => !params.get(filter.key) || filter.match(row, params.get(filter.key)))
      && (!needle || `${row.title} ${row.subtitle || ''}`.toLowerCase().includes(needle))
    ))
  }, [rows, query, statusFilter, filters, params])

  const selectRow = (id, checked) => setSelected((current) => {
    const next = new Set(current)
    if (checked) next.add(id)
    else next.delete(id)
    return next
  })
  // Bulk actions only touch rows the filters show, never ones selected earlier
  // and filtered out of sight since.
  const chosen = visible.filter((row) => selected.has(row.id))
  const toggleAll = (checked) => setSelected(checked ? new Set(visible.map((row) => row.id)) : new Set())

  const bulkActions = BULK_ACTIONS
    .filter((action) => (canHide || !action.needsSwitch) && (canDelete || !action.needsDelete))
    .map((action) => ({ ...action, rows: chosen.filter(action.applies) }))
    .filter((action) => action.rows.length > 0)

  const runBulk = async (action) => {
    setBusy(true)
    try {
      const outcome = await bulkAction(collection, action.server, action.rows.map((row) => row.id))
      notify(bulkMessage(action, outcome, rows, noun))
      setSelected(new Set())
      await load()
    } catch (failure) {
      notify({ tone: 'error', text: failure.message })
    } finally {
      setBusy(false)
      setConfirmBulk(null)
    }
  }

  // One row's Live switch. It uses the bulk endpoint, which needs no revision
  // and reports missing fields per item.
  const switchRow = async (row, on) => {
    setSwitching(row.id)
    try {
      const outcome = await bulkAction(collection, on ? 'publish' : 'unpublish', [row.id])
      notify(switchMessage(row, on, outcome, base))
      await load()
    } catch (failure) {
      notify({ tone: 'error', text: failure.message })
    } finally {
      setSwitching(null)
    }
  }
  const liveSwitch = (row) => (canHide ? { busy: switching === row.id, onChange: (on) => switchRow(row, on) } : null)

  const saveOrder = (next) => {
    clearTimeout(orderTimer.current)
    pendingOrder.current = next.map((row) => row.id)
    orderTimer.current = setTimeout(() => {
      sendOrder()
        .then(() => notify({ tone: 'notice', text: 'New order saved. It is live now.' }))
        .catch((failure) => {
          notify({ tone: 'error', text: failure.message })
          load()
        })
    }, 600)
  }
  const reorder = (next) => {
    setRows(next)
    saveOrder(next)
  }
  const move = (index, delta) => {
    const next = [...rows]
    const [item] = next.splice(index, 1)
    next.splice(index + delta, 0, item)
    reorder(next)
    // At the top or bottom the pressed arrow becomes disabled and would drop
    // focus; move it to the row's other arrow instead.
    requestAnimationFrame(() => {
      const buttons = [...document.querySelectorAll(`[data-move-row="${CSS.escape(item.id)}"]`)]
      if (buttons.includes(document.activeElement) && !document.activeElement.disabled) return
      buttons.find((button) => !button.disabled)?.focus()
    })
  }

  const createNew = async () => {
    setBusy(true)
    try {
      const created = await createItem(collection, newDraft)
      rememberPosition()
      navigate(created.id)
    } catch (failure) {
      notify({ tone: 'error', text: failure.message })
      setBusy(false)
    }
  }

  // "Add a result" elsewhere in the dashboard opens here with { create: true } in the
  // link's state: start the new item straight away. The state is cleared first, so a
  // reload or Back never creates a second one.
  const location = useLocation()
  const wantsCreate = Boolean(location.state?.create && newDraft)
  useEffect(() => {
    if (!wantsCreate) return
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    createNew()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsCreate])

  const toggleSelecting = (active) => {
    setSelecting(active)
    if (!active) setSelected(new Set())
  }
  const select = rows?.length ? {
    active: selecting,
    count: chosen.length,
    noun,
    total: visible.length,
    onToggle: toggleSelecting,
    onSelectAll: () => toggleAll(true),
    actions: busy ? [] : bulkActions.map((action) => ({
      key: action.key,
      label: action.label + (action.rows.length < chosen.length ? ` (${action.rows.length})` : ''),
      danger: action.key === 'delete',
      onClick: () => action.confirm ? setConfirmBulk(action) : runBulk(action),
    })),
  } : null
  const card = renderCard && ((row, onOpen) => renderCard(row, onOpen, overview))
  const filtersActive = Boolean(query || params.get('status') || filters.some((filter) => params.get(filter.key)))

  return (
    <div className="jd-list-page jd-collection-list">
      <div className="jd-list-head">
        <div>
          <h1 className="jd-page-title">{title}</h1>
        </div>
        <div className="jd-list-head-actions">
          {newDraft && (
            <button type="button" className="jd-admin-button jd-admin-button--primary" onClick={createNew} disabled={busy}>
              <JourneyIcon name="plus" size={16} />
              New {noun}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="jd-admin-error jd-admin-error--retry" role="alert">
          <p>{error}</p>
          <button type="button" className="jd-admin-button jd-admin-button--sm" onClick={() => { setError(''); load() }}>Try again</button>
        </div>
      )}

      {rows?.length > 0 && (
        <ListToolbar
          statuses={reordering ? [] : [
            { id: '', label: 'All', count: rows.length },
            ...statusFilters.map(({ value, label, match }) => ({ id: value, label, count: rows.filter((row) => match(row.status)).length })),
          ]}
          status={statusFilter?.value || ''}
          onStatus={(value) => setParam('status', value)}
          search={!reordering && !renderCard ? { value: query, placeholder: `Search ${title.toLowerCase()}`, onChange: (value) => setParam('q', value) } : null}
          filters={reordering ? [] : filters}
          values={Object.fromEntries(params)}
          onFilter={setParam}
          onClearAll={() => setParams({}, { replace: true })}
          shown={visible.length}
          total={rows.length}
          select={reordering ? null : select}
          extra={reorderable && rows.length > 1 && (
            <button type="button" className="jd-tb-btn" aria-pressed={reordering} onClick={() => { setReordering(!reordering); toggleSelecting(false) }}>
              {reordering ? 'Done reordering' : 'Reorder'}
            </button>
          )}
        />
      )}
      {reordering && <p className="jd-list-hint">{reorderHint || 'Drag to reorder, or use the arrows.'} The new order goes live straight away.</p>}

      {!rows && !error && <div className="jd-skeleton jd-skeleton--list" role="status" aria-label="Loading" />}

      {rows && rows.length === 0 && (
        <div className="jd-empty jd-empty--inline">
          <p>{emptyText}</p>
        </div>
      )}

      {rows && rows.length > 0 && !reordering && (
        visible.length === 0 ? (
          <div className="jd-empty jd-empty--inline">
            <p>Nothing matches these filters.</p>
            {filtersActive && <button type="button" className="jd-link-button" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
          </div>
        ) : (
          <ul className={card ? 'jd-service-cards' : 'jd-simple-list'} aria-label={title}>
            {visible.map((row) => (
              <li key={row.id} className={`jd-simple-row${selected.has(row.id) ? ' is-selected' : ''}${card ? ' jd-service-card-row' : ''}`}>
                <Row row={row} selecting={selecting} selected={selected.has(row.id)} onSelect={selectRow}
                  live={liveSwitch(row)} onOpen={rememberPosition} renderCard={card} />
              </li>
            ))}
          </ul>
        )
      )}

      {rows && reordering && (
        <Reorder.Group axis="y" values={rows} onReorder={reorder} className="jd-simple-list jd-rows--reorder" aria-label={`${title}, in site order`}>
          {rows.map((row, index) => (
            <ReorderRow key={row.id} row={row} live={liveSwitch(row)} onMove={move} index={index} total={rows.length} />
          ))}
        </Reorder.Group>
      )}

      {confirmBulk && (
        <ConfirmDialog
          title={`${confirmBulk.key === 'delete' ? 'Delete' : 'Take'} ${counted(confirmBulk.rows.length, noun)}${confirmBulk.key === 'delete' ? '' : ' offline'}?`}
          confirmLabel={confirmBulk.label}
          tone={confirmBulk.key === 'delete' ? 'danger' : 'primary'}
          busy={busy}
          onConfirm={() => runBulk(confirmBulk)}
          onCancel={() => setConfirmBulk(null)}
        >
          <p>{confirmBulk.key === 'delete'
            ? 'They are removed from the site and from your dashboard. This cannot be undone.'
            : 'They come off the site straight away. They stay here, and you can switch them back on at any time.'}</p>
        </ConfirmDialog>
      )}
    </div>
  )
}

