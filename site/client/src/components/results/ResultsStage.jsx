import { useSyncExternalStore } from 'react'
import Framed from '../home/Framed'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Tablets and phones get the act without its pin: no scroll beats there (PAGE-PLAYBOOK.md).
const STACKED = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 1024px)') : null
function useStacked() {
  return useSyncExternalStore(
    (onChange) => { STACKED?.addEventListener('change', onChange); return () => STACKED?.removeEventListener('change', onChange) },
    () => Boolean(STACKED?.matches),
    () => false,
  )
}

// Chapter two opens on a dark stage: a client under one light, the photo settling as you scroll. A kit
// act (kit/acts.js) writes its pin progress as --p; results.css eases the photo with it.
// It stays mounted when a filter empties the stage (hidden instead), because the kit booted on it.
export default function ResultsStage({ count }) {
  const media = useMedia()
  const stacked = useStacked()
  const photo = media(
    'results-page.stage',
    `${R2}/cms/development/instagram-client-rachelaccadia-2025-12-20-05.webp`,
    'Rachel on stage at ICN South Australia under a single spotlight, holding a front double biceps',
  )
  return (
    <section
      id="stage"
      className="act res-stage-act"
      data-act={stacked ? undefined : ''}
      data-stage="none"
      data-span="1.4"
      data-tone="dark"
      aria-labelledby="res-stage-title"
      hidden={!count}
    >
      <div className="stage res-stage">
        <figure className="res-stage-pic" data-cms-section={photo.slotId}>
          <Framed src={photo.src} alt={photo.alt} style={framedImageStyle(photo) || { objectPosition: '50% 30%' }} />
        </figure>
        <div className="res-stage-copy">
          <h2 id="res-stage-title" className="jd-display">Some of them end up on <em>stage</em>.</h2>
          <p>&ldquo;I&rsquo;ve actually had success with people who never thought they&rsquo;d compete.&rdquo;</p>
          <span className="res-ch-count">{count} {count === 1 ? 'result' : 'results'}</span>
        </div>
      </div>
    </section>
  )
}
