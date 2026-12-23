import { formatChangelogDate } from '../changelog'

function UpdateText({ text, compact }) {
  if (!compact || text.length < 240) return <p className="jd-changelog-text">{text}</p>
  const sentence = text.match(/^.{25,185}?[.!?](?=\s)/)?.[0]
  const preview = sentence || `${text.slice(0, 160).replace(/\s+\S*$/, '')}…`
  return (
    <details className="jd-update">
      <summary><span>{preview}</span><span className="jd-update-toggle">Read update</span></summary>
      <p className="jd-changelog-text">{text}</p>
    </details>
  )
}

export default function ChangelogList({ entries, compact = false }) {
  return (
    <ol className="jd-changelog">
      {entries.map((entry, index) => (
        <li key={`${entry.date}-${index}`} className="jd-changelog-entry">
          <time className="jd-changelog-date" dateTime={entry.date}>{formatChangelogDate(entry.date)}</time>
          <UpdateText text={entry.text} compact={compact} />
        </li>
      ))}
    </ol>
  )
}
