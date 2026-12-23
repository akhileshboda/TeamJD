import Framed from '../home/Framed'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Results' opening (RESULTS-BRIEF.md), in the light. The whole library is the proof, so the opening
// says it in one line, then points down into the library.
// The photo is a dashboard spot (results-page.opening): a real client photo already displayed in the live Results library.
export default function ResultsOpening({ notice, onClear }) {
  const media = useMedia()
  const photo = media(
    'results-page.opening',
    `${R2}/cms/production/instagram-competitor-maxine-state-2025-v2.webp`,
    'Maxine on stage with her title',
  )
  return (
    <section className="res-open" data-tone="light" aria-labelledby="results-title">
      <h1 id="results-title" className="jd-display res-open-title" tabIndex={-1}>
        Every result here is <em>real</em>.
      </h1>
      <figure className="res-open-pic" data-cms-section={photo.slotId}>
        <Framed src={photo.src} alt={photo.alt} style={framedImageStyle(photo) || { objectPosition: '50% 20%' }} loading="eager" />
      </figure>
      <p className="res-open-sub">
        Personal bests, leaner bodies, first shows and overall titles, each one in the client&rsquo;s own photos.
      </p>
      <a
        className="res-open-more"
        href="#everyday"
        // scroll in place, so the URL keeps no #hash (components/ScrollToTop.jsx)
        onClick={(event) => { event.preventDefault(); document.querySelector('#everyday')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
      >
        See them all
        <span className="res-open-more-dot" aria-hidden="true"><i /></span>
      </a>
      <p className="res-open-notice" aria-live="polite">
        {notice ? (
          <>
            {notice} <button type="button" className="jd-link" onClick={onClear}>Show every result</button>
          </>
        ) : null}
      </p>
    </section>
  )
}
