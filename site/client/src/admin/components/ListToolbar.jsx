import { useEffect, useId, useRef, useState } from 'react'
import Icon from './AdminIcon'
import { useModalFocus } from './ui'
import { useEditorBar } from '../editorBar'

// The list toolbar (CMS-SPEC.md, "The list toolbar"; approved/cms-results.html).
// One white module, every control 44px on one centre line:
//   status filter (segmented) · search · Filter · | · Select
// A second line of chips when a search or filter is active. In select mode the module
// turns graphite and carries only the bulk actions that apply; on phones the bottom
// capsule becomes one "Actions for N" button. A screen leaves out what it lacks.
//
// statuses   [{ id, label, count }], with status and onStatus
// search     { value, onChange, placeholder } or null
// filters    [{ key, label, options: [{ value, label }] }], with values and onFilter
// shown, total  counts for "Showing 3 of 29"
// select     null, or { active, onToggle, count, total, noun, onSelectAll, actions: [{ key, label, danger, onClick }] }
// extra      controls of the screen's own, before the divider (Reorder)

function FilterMenu({ filters, values, onFilter }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  const panelId = useId()
  const active = filters.filter((filter) => values[filter.key]).length

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key !== 'Escape' || !root.current?.contains(document.activeElement)) return
      setOpen(false)
      trigger.current?.focus()
    }
    const onPointer = (event) => !root.current?.contains(event.target) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <div className="jd-tb-filter" ref={root}>
      <button ref={trigger} type="button" className="jd-tb-btn" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <Icon name="sliders" size={18} />
        <span className="jd-tb-btn-label">Filter</span>
        {active > 0 && <b aria-label={`${active} on`}>{active}</b>}
      </button>
      {open && (
        <div className="jd-tb-pop" id={panelId} role="group" aria-label="Filters">
          {filters.map((filter) => (
            <label key={filter.key} className="jd-tb-pop-field">
              <span>{filter.label}</span>
              <select className="jd-input jd-select" value={values[filter.key] || ''} onChange={(event) => onFilter(filter.key, event.target.value)}>
                <option value="">Any</option>
                {filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

// Phones: the bulk actions open from the bottom capsule, as a sheet.
function ActionSheet({ select, onClose }) {
  const sheetRef = useRef(null)
  const cancelRef = useRef(null)
  useModalFocus(sheetRef, cancelRef, onClose)
  return (
    <div className="jd-tb-sheet-layer" role="dialog" aria-modal="true" aria-label={`Actions for ${select.count} ${select.count === 1 ? select.noun : `${select.noun}s`}`}>
      <button type="button" className="jd-tb-sheet-backdrop" aria-hidden="true" tabIndex={-1} onClick={onClose} />
      <div className="jd-tb-sheet" ref={sheetRef}>
        {select.actions.map((action) => (
          <button key={action.key} type="button" className={action.danger ? 'is-danger' : undefined}
            onClick={() => { onClose(); action.onClick() }}>
            {action.label}
          </button>
        ))}
        <button ref={cancelRef} type="button" className="is-cancel" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}

export default function ListToolbar({
  statuses = [],
  status = '',
  onStatus,
  search = null,
  filters = [],
  values = {},
  onFilter,
  onClearAll,
  shown,
  total,
  select = null,
  extra = null,
  label = 'List controls',
}) {
  const searchId = useId()
  const [sheet, setSheet] = useState(false)
  const selecting = Boolean(select?.active)
  const activeFilters = filters.filter((filter) => values[filter.key])
  const searching = Boolean(search?.value)
  const narrowed = searching || activeFilters.length > 0

  // Phones: in select mode the bottom capsule is one "Actions for N" button.
  const noun = select ? (select.count === 1 ? select.noun : `${select.noun}s`) : ''
  useEditorBar(selecting ? {
    wide: true,
    status: '',
    action: select.count ? `Actions for ${select.count} ${noun}` : `Choose ${select.noun}s`,
    disabled: !select.count || !select.actions.length,
    busy: false,
    onAction: () => setSheet(true),
  } : null)

  if (selecting) {
    return (
      <div className="jd-tb is-select" role="region" aria-label={`Selected ${select.noun}s`}>
        <div className="jd-tb-line">
          <p className="jd-tb-count"><b>{select.count}</b> selected</p>
          {select.count < select.total && (
            <button type="button" className="jd-tb-link" onClick={select.onSelectAll}>Select all {select.total}</button>
          )}
          <span className="jd-tb-sp" />
          <div className="jd-tb-actions">
            {select.actions.map((action) => (
              <button key={action.key} type="button" className={`jd-tb-btn${action.danger ? ' is-danger' : ''}`} onClick={action.onClick}>
                {action.label}
              </button>
            ))}
            {select.actions.length > 0 && <span className="jd-tb-div" aria-hidden="true" />}
          </div>
          <button type="button" className="jd-tb-btn jd-tb-done" onClick={() => select.onToggle(false)}>Done</button>
        </div>
        {sheet && <ActionSheet select={select} onClose={() => setSheet(false)} />}
      </div>
    )
  }

  return (
    <div className={`jd-tb${search && filters.length ? ' jd-tb--browse' : ''}${narrowed ? ' is-narrowed' : ''}`} role="region" aria-label={label}>
      <div className="jd-tb-line">
        {statuses.length > 1 && (
          <div className="jd-tb-seg" role="group" aria-label="Show">
            {statuses.map((item) => (
              <button key={item.id || 'all'} type="button" aria-pressed={status === item.id} onClick={() => onStatus(item.id)}>
                {item.label}<span>{item.count}</span>
              </button>
            ))}
          </div>
        )}
        <span className="jd-tb-sp" />
        {search && (
          <div className={`jd-tb-search${searching ? ' is-on' : ''}`}>
            <Icon name="search" size={16} />
            <label className="visually-hidden" htmlFor={searchId}>{search.placeholder}</label>
            <input id={searchId} type="search" value={search.value} placeholder={search.placeholder} spellCheck={false}
              onChange={(event) => search.onChange(event.target.value)}
              onKeyDown={(event) => event.key === 'Escape' && search.onChange('')} />
            {searching && (
              <button type="button" className="jd-tb-clear" aria-label="Clear search" onClick={() => search.onChange('')}>
                <Icon name="close" size={12} />
              </button>
            )}
          </div>
        )}
        {filters.length > 0 && <FilterMenu filters={filters} values={values} onFilter={onFilter} />}
        {extra}
        {select && (
          <>
            <span className="jd-tb-div" aria-hidden="true" />
            <button type="button" className="jd-tb-btn jd-tb-select" onClick={() => select.onToggle(true)}><Icon name="selectItems" size={18} />Select</button>
          </>
        )}
      </div>
      {narrowed && (
        <div className="jd-tb-chips">
          <span>Showing {shown} of {total}</span>
          {activeFilters.map((filter) => {
            const option = filter.options.find((item) => item.value === values[filter.key])
            return (
              <button key={filter.key} type="button" className="jd-tb-chip" aria-label={`Remove filter ${option?.label || values[filter.key]}`}
                onClick={() => onFilter(filter.key, '')}>
                {option?.label || values[filter.key]}<Icon name="close" size={11} />
              </button>
            )
          })}
          <button type="button" className="jd-tb-link" onClick={onClearAll}>Clear all</button>
        </div>
      )}
    </div>
  )
}
