import ResultTile from './ResultTile'

// One chapter's library: everyday in the light, or the stage on graphite. An empty chapter (a filter
// that leaves it nothing) is not shown at all. The stage's heading lives in its opening act, so that
// chapter passes no title and points at the act's heading instead.
export default function ResultsChapter({ id, tone, title, lede, labelledBy, results, onOpen, eagerCount = 0 }) {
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
      <ul className="res-grid">
        {results.map((result, index) => (
          <ResultTile key={result.id} result={result} onOpen={onOpen} eager={index < eagerCount} />
        ))}
      </ul>
    </section>
  )
}
