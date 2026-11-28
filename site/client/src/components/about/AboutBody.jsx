import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import Framed from '../home/Framed'
import FindYourFitLink from '../FindYourFitLink'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// About's acts 2 to 4 (ABOUT-BRIEF.md §5c): Jake, the results he brings, then the close. Photos are
// dashboard spots (server/services/mediaSlots.js, about.*) and the results come from the CMS, so Jake
// can change both. None of the photos appear on Home. Headlines are code, as on Home.

// Act 2: Jake. His own words from the current site, tightened, beside him on stage with an athlete.
export function AboutJake() {
  const media = useMedia()
  // the one real photo of Jake no other page uses; it is only 400px, so it shows small (a shoot fixes it)
  const photo = media('about.jake-1', '/api/assets/jake-stage', 'Jake on stage at ICN South Australia with one of his athletes, who is holding up her title')
  return (
    <section className="about-jake" data-tone="light" aria-labelledby="about-jake-title">
      <h2 id="about-jake-title" className="jd-display">Every plan is mine.</h2>
      <figure className="about-jake-pic" data-cms-section={photo.slotId}>
        <Framed src={photo.src} alt={photo.alt} style={framedImageStyle(photo)} />
        <figcaption>On stage with one of my athletes at ICN South Australia.</figcaption>
      </figure>
      <div className="about-jake-body" data-reveal>
        <p className="about-jake-lead">
          Your program, your food and every answer to your check-ins come from me, never from a template.
        </p>
        <p>
          Some of my clients are building to a stage. Others want to lose fat, get strong again or feel at home in their body. Each of them gets the standard I held myself to on stage: Overall Men&rsquo;s Physique, ICN SA Titles, 2017.
        </p>
        <p className="about-jake-where">In person at Form First, a private studio in Thebarton, or online through our coaching app with a video call every fortnight.</p>
      </div>
    </section>
  )
}

// The four results act 3 walks through, by CMS result id, each with a fresh photo of that client.
const PICKS = [
  { id: 'ig-rachel', path: 'instagram-client-rachelaccadia-2025-12-20-02', alt: 'Rachel on stage holding her overall trophy and sash' },
  { id: 'ig-gabi', path: 'instagram-client-gabidollar-2026-10-16-01', alt: 'Gabi posing on stage at ICN South Australia' },
  { id: 'ig-ben', path: 'instagram-client-its-bmitch-2026-10-19-03', alt: 'Ben on stage in the Men’s Physique line-up' },
  { id: 'ig-ethan', path: 'instagram-client-ethan-lifts-2026-10-04-03', alt: 'Ethan flexing on stage with his medal' },
]

// Tablets and phones get act 3 as a plain list until the breakpoint pass, so it carries no scroll beats.
const STACKED = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 1024px)') : null
function useStacked() {
  return useSyncExternalStore(
    (onChange) => { STACKED?.addEventListener('change', onChange); return () => STACKED?.removeEventListener('change', onChange) },
    () => Boolean(STACKED?.matches),
    () => false,
  )
}

// Act 3: the results he brings. The act pins and steps through one result at a time: the photo
// changes in the frame while the result's own line, from the CMS, rises beside it.
export function AboutResults({ results = [] }) {
  const media = useMedia()
  const stacked = useStacked()
  const rows = PICKS.map((pick, index) => {
    const result = results.find((r) => String(r.id) === pick.id)
    if (!result?.name) return null
    const photo = media(`about.result-${index + 1}`, `${R2}/cms/development/${pick.path}.webp`, pick.alt)
    return { ...pick, result, photo }
  }).filter(Boolean)
  if (!rows.length) return null
  const step = 1 / rows.length
  const beat = (i) => (stacked ? undefined : `${Math.max(0, i * step - 0.02).toFixed(3)} ${i === rows.length - 1 ? 1 : ((i + 1) * step + 0.02).toFixed(3)}`)

  return (
    <section
      className="act about-res-act"
      data-act={stacked ? undefined : ''}
      data-stage="none"
      data-span={(rows.length * 0.85 + 1).toFixed(2)}
      data-tone="dark"
      data-cms-section="results"
      aria-labelledby="about-res-title"
    >
      <div className="stage about-res">
        <div className="about-res-head">
          <h2 id="about-res-title" className="jd-display">What my clients take home.</h2>
          <Link className="jd-link" to="/results">Every client&rsquo;s story</Link>
        </div>
        <div className="about-res-frame">
          {rows.map((row, i) => (
            <div key={row.id} className="about-res-pic beat" style={{ '--i': i }} data-beat={beat(i)} data-cms-section={row.photo.slotId}>
              <Framed src={row.photo.src} alt={row.photo.alt} style={framedImageStyle(row.photo)} />
            </div>
          ))}
        </div>
        <ol className="about-res-lines">
          {rows.map((row, i) => (
            <li key={row.id} className="about-res-line beat" style={{ '--i': i }} data-beat={beat(i)}>
              <p className="jd-display">{row.result.name}.</p>
              <span>{row.result.caption}</span>
            </li>
          ))}
        </ol>
        <div className="about-res-ticks" aria-hidden="true">
          {rows.map((row, i) => <i key={row.id} className="beat" data-beat={beat(i)} />)}
        </div>
      </div>
    </section>
  )
}

// Act 4: the close, back in the light room. The one action sits under the line, not off to the side.
export function AboutClose() {
  return (
    <section className="about-close" data-tone="light" aria-labelledby="about-close-title">
      <h2 id="about-close-title" className="jd-display">Tell me where you want to be.</h2>
      <div className="about-close-act">
        <p>Find Your Fit is a few questions. Then we talk it through on a free 15&#8209;minute call.</p>
        <FindYourFitLink className="jd-cta" data-cta>
          Find Your Fit <span aria-hidden="true" className="jd-arrow" />
        </FindYourFitLink>
      </div>
    </section>
  )
}
