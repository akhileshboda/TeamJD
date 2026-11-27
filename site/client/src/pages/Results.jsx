import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ResultsViewer from '../components/ResultsViewer'
import ResultsOpening from '../components/results/ResultsOpening'
import ResultsChapter from '../components/results/ResultsChapter'
import ResultsStage from '../components/results/ResultsStage'
import ResultsClose from '../components/results/ResultsClose'
import {
  libraryCounts,
  readParams,
  serviceFilters,
  visibleResults,
} from '../components/results/resultsPage'
import { RESULT_AUDIENCE_LABELS } from '../utils/resultsLibrary'
import { isPreviewWindow, useContent } from '../hooks/useContent'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/results.css'
import '../styles/results-tablet.css'
import '../styles/results-phone.css'

const LEGACY_KEYS = ['q', 'audience', 'category', 'sort', 'page', 'type']

// Results (docs/redesign/RESULTS-BRIEF.md): a deeper chapter of Home's results strip, in Home's
// system. The whole CMS library in two chapters: everyday changes in the light, then the lights go
// down for the stage. A service filter narrows both; tapping a result opens its story.
export default function Results() {
  usePageMeta({ page: 'results' })
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const { data } = useContent('results')
  const { data: services } = useContent('services')
  const results = useMemo(() => data || [], [data])
  const [searchParams, setSearchParams] = useSearchParams()
  const viewerOriginRef = useRef(null)
  // ?view=<id> opens a result directly: shareable links, service pages and dashboard previews.
  const [selectedId, setSelectedId] = useState(() => searchParams.get('view'))

  const filters = useMemo(() => serviceFilters(results, services || []), [results, services])
  const params = readParams(searchParams, filters)
  const counts = useMemo(() => libraryCounts(results), [results])
  const { everyday, stage } = useMemo(
    () => visibleResults(results, params),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [results, params.service, params.query, params.audience, params.category, params.sort],
  )
  // the story view steps through the library in the order it is shown: everyday, then the stage
  const shown = useMemo(() => [...everyday, ...stage], [everyday, stage])
  const selectedIndex = selectedId === null ? -1 : shown.findIndex((result) => String(result.id) === String(selectedId))
  const selectedResult = selectedIndex >= 0 ? shown[selectedIndex] : null
  const previousResult = selectedIndex > 0 ? shown[selectedIndex - 1] : null
  const nextResult = selectedIndex >= 0 && selectedIndex < shown.length - 1 ? shown[selectedIndex + 1] : null

  useEffect(() => {
    // Wait for the library before dropping a selection it does not contain. In the dashboard's
    // preview the published library can arrive before the draft being edited, so the selection is
    // kept and opens as soon as the draft arrives.
    if (data && selectedId !== null && selectedIndex === -1 && !isPreviewWindow()) setSelectedId(null)
  }, [data, selectedId, selectedIndex])

  const legacy = [
    params.query ? `matching “${params.query}”` : '',
    params.audience !== 'all' ? `for ${RESULT_AUDIENCE_LABELS[params.audience].toLowerCase()}` : '',
    params.category !== 'all' ? 'in one category' : '',
  ].filter(Boolean)
  const narrowed = legacy.length > 0
  const notice = narrowed
    ? (shown.length ? `Showing ${shown.length} ${shown.length === 1 ? 'result' : 'results'} ${legacy.join(' ')}.` : `Nothing ${legacy.join(' ')} yet.`)
    : ''

  const setService = (id) => {
    const next = new URLSearchParams(searchParams)
    next.delete('category')
    next.delete('page')
    if (id) next.set('service', id)
    else next.delete('service')
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }
  const clearAll = () => {
    const next = new URLSearchParams(searchParams)
    LEGACY_KEYS.concat('service').forEach((key) => next.delete(key))
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  const openResult = (result, trigger) => {
    viewerOriginRef.current = trigger
    setSelectedId(result.id)
  }
  const closeViewer = () => {
    const closingId = selectedId
    setSelectedId(null)
    window.requestAnimationFrame(() => {
      if (viewerOriginRef.current?.isConnected) {
        viewerOriginRef.current.focus()
        return
      }
      const id = window.CSS?.escape ? window.CSS.escape(String(closingId)) : String(closingId)
      const tile = document.querySelector(`[data-result-id="${id}"]`)
      if (tile) tile.focus()
      else document.getElementById('results-title')?.focus()
    })
  }

  return (
    <div className="jd-home jd-results" ref={rootRef}>
      <ResultsOpening
        counts={counts}
        filters={filters}
        active={params.service}
        onFilter={setService}
        notice={notice}
        onClear={clearAll}
      />
      <ResultsChapter
        id="everyday"
        tone="light"
        title="The everyday."
        lede="Stronger lifts and lighter scales, from people training for their own lives."
        results={everyday}
        onOpen={openResult}
        eagerCount={4}
      />
      <ResultsStage count={stage.length} />
      <ResultsChapter id="stage" tone="dark" labelledBy="res-stage-title" results={stage} onOpen={openResult} />
      <ResultsClose />
      <ResultsViewer
        result={selectedResult}
        position={selectedIndex + 1}
        total={shown.length}
        previousResult={previousResult}
        nextResult={nextResult}
        onPrevious={() => previousResult && setSelectedId(previousResult.id)}
        onNext={() => nextResult && setSelectedId(nextResult.id)}
        onClose={closeViewer}
      />
    </div>
  )
}
