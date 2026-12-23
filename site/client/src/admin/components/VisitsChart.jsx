import { useMemo, useState } from 'react'

const WIDTH = 1000
const HEIGHT = 260

const shortDate = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const longDate = new Intl.DateTimeFormat('en-AU', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' })
// The same grouping as the scoreboard above (1,234).
const number = new Intl.NumberFormat('en-AU')
const asDate = (day) => new Date(`${day}T00:00:00Z`)

// Each day has a bar for this period and a quieter one for the period before.
export default function VisitsChart({ daily }) {
  const [active, setActive] = useState(null)

  const geometry = useMemo(() => {
    const max = Math.max(1, ...daily.map((day) => Math.max(day.visits, day.previousVisits)))
    const step = WIDTH / Math.max(1, daily.length)
    const height = (value) => value / max * HEIGHT * 0.86
    return { step, height }
  }, [daily])

  const onPointer = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const fraction = (event.clientX - box.left) / box.width
    setActive(Math.max(0, Math.min(daily.length - 1, Math.floor(fraction * daily.length))))
  }

  // Arrow keys walk the days for keyboard users; Escape hides the readout.
  const onKeyDown = (event) => {
    const last = daily.length - 1
    const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }
    if (event.key === 'Escape') return setActive(null)
    if (!(event.key in moves)) return undefined
    event.preventDefault()
    return setActive((current) => Math.max(0, Math.min(last, (current ?? last) + moves[event.key])))
  }

  const activeDay = active === null ? null : daily[active]
  const ticks = [...new Set([0, Math.floor((daily.length - 1) / 2), daily.length - 1])]
  if (!daily.length) return null

  return (
    <figure className="jd-chart">
      <div
        className="jd-chart-plot"
        role="group"
        aria-roledescription="chart"
        tabIndex={0}
        aria-label="Daily visits chart. Use the arrow keys to read each day."
        aria-describedby="jd-chart-caption"
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setActive(null)}
      >
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" role="img" aria-labelledby="jd-chart-caption">
          {[0.25, 0.5, 0.75].map((fraction) => (
            <line key={fraction} className="jd-chart-grid" x1="0" x2={WIDTH} y1={HEIGHT * fraction} y2={HEIGHT * fraction} />
          ))}
          {daily.map((day, index) => {
            const { step, height } = geometry
            const x = index * step
            return (
              <g key={day.date}>
                <rect className="jd-visits-before" x={x + step * 0.1} y={HEIGHT - height(day.previousVisits)}
                  width={step * 0.4} height={height(day.previousVisits)} />
                <rect className="jd-visits-now" x={x + step * 0.52} y={HEIGHT - height(day.visits)}
                  width={step * 0.4} height={height(day.visits)} />
              </g>
            )
          })}
          {activeDay && (
            <line className="jd-chart-cursor" x1={(active + 0.5) * geometry.step} x2={(active + 0.5) * geometry.step} y1="0" y2={HEIGHT} />
          )}
        </svg>
        {activeDay && (
          <div
            role="status"
            className="jd-chart-tooltip"
            style={{ left: `${((active + 0.5) / daily.length) * 100}%` }}
            data-edge={active < daily.length * 0.2 ? 'start' : active > daily.length * 0.8 ? 'end' : undefined}
          >
            <strong>{number.format(activeDay.visits)} {activeDay.visits === 1 ? 'visit' : 'visits'}</strong>
            <span>{longDate.format(asDate(activeDay.date))}</span>
            <span className="jd-chart-tooltip-muted">Period before: {number.format(activeDay.previousVisits)}</span>
          </div>
        )}
      </div>
      <div className="jd-chart-axis" aria-hidden="true">
        {ticks.map((index) => (
          <span key={index}>{shortDate.format(asDate(daily[index].date))}</span>
        ))}
      </div>
      <figcaption id="jd-chart-caption" className="visually-hidden">
        Daily visits from {longDate.format(asDate(daily[0].date))} to {longDate.format(asDate(daily.at(-1).date))}:{' '}
        {daily.map((day) => `${shortDate.format(asDate(day.date))} ${number.format(day.visits)}`).join(', ')}.
      </figcaption>
    </figure>
  )
}
