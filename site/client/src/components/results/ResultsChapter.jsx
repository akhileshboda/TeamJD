import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import ResultTile from './ResultTile'
import { balancedWidths, rowSpec } from './balancedRows'

const DEFAULT_RATIO = 0.78

// The grid's width, followed as the window resizes.
function useWidth(ref, present) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const measure = () => setWidth(el.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, present])
  return width
}

// One chapter's library: everyday in the light, or the stage on graphite. An empty chapter (a filter
// that leaves it nothing) is not shown at all. The stage's heading lives in its opening act, so that
// chapter passes no title and points at the act's heading instead.
export default function ResultsChapter({ id, tone, title, lede, labelledBy, results, onOpen, eagerCount = 0 }) {
  const gridRef = useRef(null)
  const width = useWidth(gridRef, results.length > 0)
  const [ratios, setRatios] = useState({})
  const onRatio = useCallback((key, ratio) => setRatios((all) => (all[key] === ratio ? all : { ...all, [key]: ratio })), [])
  // rows that each fill the width, in the library's order (balancedRows.js)
  const widths = width && typeof window !== 'undefined'
    ? balancedWidths(results.map((r) => ratios[r.id] || DEFAULT_RATIO), width, rowSpec(window.innerWidth, id === 'stage'))
    : []
  if (!results.length) return null
  return (
    <section
      id={title ? id : undefined}
      className={`res-ch res-ch--${id}`}
      data-tone={tone}
      data-cms-section="results"
      aria-labelledby={title ? `res-${id}-title` : labelledBy}
    >
      {title ? (
        <header className="res-ch-head">
          <h2 id={`res-${id}-title`} className="jd-display">{title}</h2>
          <p>{lede}</p>
          <span className="res-ch-count">{results.length} {results.length === 1 ? 'result' : 'results'}</span>
        </header>
      ) : null}
      <ul className={`res-grid${widths.length ? ' is-balanced' : ''}`} ref={gridRef}>
        {results.map((result, index) => (
          <ResultTile key={result.id} result={result} onOpen={onOpen} eager={index < eagerCount} width={widths[index]} onRatio={onRatio} />
        ))}
      </ul>
    </section>
  )
}
