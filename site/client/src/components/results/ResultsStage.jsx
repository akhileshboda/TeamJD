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

// Chapter two opens as the lights go down (the reverse of Services, where they come up): the ice room
// of chapter one sinks into the floor, and a client is left on a dark stage under one light. A kit
// act (kit/acts.js) writes its pin progress as --p; results.css turns that into the fall of the light.
// The nav stays light while the ice is still under it (data-light-until, hooks/useNavTone.js).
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
      data-span="1.8"
      data-tone="dark"
      aria-labelledby="res-stage-title"
      hidden={!count}
    >
      <div className="stage res-stage" data-light-until={stacked ? undefined : '0.16'}>
        <figure className="res-stage-pic" data-cms-section={photo.slotId}>
          <Framed src={photo.src} alt={photo.alt} style={framedImageStyle(photo) || { objectPosition: '50% 30%' }} />
        </figure>
        <div className="res-stage-copy">
          <h2 id="res-stage-title" className="jd-display">Some of them end up on <em>stage</em>.</h2>
          <p>&ldquo;I&rsquo;ve actually had success with people who never thought they&rsquo;d compete.&rdquo;</p>
          <span className="res-ch-count">{count} {count === 1 ? 'result' : 'results'}</span>
        </div>
        {/* chapter one's room says what is about to happen, then sinks with it */}
        <span className="res-stage-light" aria-hidden="true">
          <span className="res-stage-cue jd-display">Then the lights go down.</span>
        </span>
      </div>
    </section>
  )
}
