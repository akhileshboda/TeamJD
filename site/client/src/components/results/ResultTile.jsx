import { useState } from 'react'
import Framed from '../home/Framed'
import { useAssets } from '../../hooks/useAssets'
import { resultLabel } from './resultsPage'

// One result in a chapter. The photo keeps its own shape (rows of equal height, natural widths), so
// a before-and-after is never cropped. The whole card opens the result's story.
export default function ResultTile({ result, onOpen, eager = false, width, onRatio }) {
  const resolveAsset = useAssets()
  const [ratio, setRatio] = useState(null)
  const { who, what } = resultLabel(result)
  const src = resolveAsset(result.src)
  return (
    <li className="res-item" style={{ '--ar': ratio || 0.78, ...(width ? { width } : null) }}>
      <button
        type="button"
        className="res-tile"
        data-result-id={result.id}
        onClick={(event) => onOpen(result, event.currentTarget)}
      >
        <Framed
          src={src}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          // once the photo loads, its tile takes the photo's own shape
          onLoad={(event) => {
            const { naturalWidth: w, naturalHeight: h } = event.currentTarget
            if (!w || !h) return
            const next = Math.min(1.6, Math.max(0.5, w / h))
            setRatio(next)
            onRatio?.(result.id, next)
          }}
        />
        {/* the visible words name the button (screen readers hear "Krissy, 7 new PBs. Open the story") */}
        <span className="res-tile-text">
          <span className="res-tile-who"><span className="res-tile-name">{who}</span>{what ? <span className="sr-only">, </span> : null}<span className="jd-arrow" aria-hidden="true" /></span>
          {what ? <span className="res-tile-what">{what}</span> : null}
          <span className="sr-only">. Open the story</span>
        </span>
      </button>
    </li>
  )
}
