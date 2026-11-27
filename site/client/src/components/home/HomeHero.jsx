import { useLayoutEffect, useRef } from 'react'
import FindYourFitLink from '../FindYourFitLink'
import logoMask from '../../assets/logo-hover-nav.webp'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
import { usePhone } from '../../hooks/usePhone'
import { useTablet } from '../../hooks/useTablet'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// The frame steps through real photos of Jake with clients as the visitor scrolls (one hard cut
// each, no dissolves), then opens into the light room that the next section sits in.
// `from` is the pin progress where each photo takes over. Defaults match server/services/mediaSlots.js.
export const CORNER = [
  { from: 0, path: `${R2}/cms/development/instagram-jake-with-rachelaccadia-2025-12-20-01.webp`, alt: 'Jake Dedert laughing with Rachel after she won two overall titles', caption: 'Rachel, with Jake after winning two overall titles.', focus: '50% 4%', zoom: 1.8 },
  { from: 0.2, path: `${R2}/cms/development/instagram-jake-with-ethan-lifts-2026-10-10-02.webp`, alt: 'Jake guiding his client Ethan through his posing backstage', caption: 'Ethan and Jake, going over his posing.', focus: '40% 30%', zoom: 1.25 },
  { from: 0.34, path: `${R2}/cms/development/instagram-jake-with-gabidollarfit-2026-10-07-02.webp`, alt: 'Jake taking a selfie on stage with Gabi after her Ms Swimsuit overall win', caption: 'Gabi, with Jake after her Ms Swimsuit overall win.', focus: '45% 20%', zoom: 1.35 },
  { from: 0.46, path: `${R2}/site-assets/misc/whatsapp-image-2026-06-16-at-12-41-28-1.webp`, alt: 'Jake backstage with two of his clients after their category wins', caption: '' /* names to confirm with Akhil; no caption beats a generic one */, focus: '50% 18%', zoom: 1.3 },
]

export default function HomeHero() {
  const media = useMedia()
  const phone = usePhone()
  const tablet = useTablet()
  const stageRef = useRef(null)
  const frameRef = useRef(null)

  // The light room opens out of the frame, so the stage needs the frame's insets in px.
  useLayoutEffect(() => {
    const stage = stageRef.current
    const frame = frameRef.current
    if (!stage || !frame) return undefined
    const measure = () => {
      const s = stage.getBoundingClientRect()
      const f = frame.getBoundingClientRect()
      stage.style.setProperty('--ft', `${f.top - s.top}px`)
      stage.style.setProperty('--fl', `${f.left - s.left}px`)
      stage.style.setProperty('--fr', `${s.right - f.right}px`)
      stage.style.setProperty('--fb', `${s.bottom - f.bottom}px`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    ro.observe(frame)
    return () => ro.disconnect()
  }, [])

  const photos = CORNER.map((photo, index) => {
    const slot = media(`home.corner-${index + 1}`, photo.path, photo.alt)
    const style = slot.replaced
      ? framedImageStyle(slot)
      : { objectPosition: photo.focus, transform: `scale(${photo.zoom})`, transformOrigin: photo.focus }
    return { ...photo, slot, style, to: CORNER[index + 1]?.from ?? 2 }
  })

  return (
    <section className="act hero-act" data-act data-stage="none" data-span="4" data-tone="dark" aria-labelledby="home-hero-title" style={{ '--logo-mask': `url(${logoMask})` }}>
      <div className="stage" ref={stageRef}>
        <h1 id="home-hero-title" className="sr-only">In your corner.</h1>
        {/* Team JD lockup, tinted cyan through the logo's own alpha (styles/home.css) */}
        <span className="hero-logo beat" data-beat="0 0.48" aria-hidden="true" />
        {/* Phones and tablets: who is in the photo sits on the lockup's row, flush right
            (styles/home-phone.css, styles/home-tablet.css) */}
        {phone || tablet ? (
          <p className="hero-tag">
            {photos.map((photo) => (
              <span key={photo.path} style={{ '--a': photo.from, '--b': photo.to }}>{photo.caption}</span>
            ))}
          </p>
        ) : null}

        <span className="hero-word hero-word--l beat" data-beat="0 0.48" aria-hidden="true">
          In your<span className="hero-word-tail"> corner.</span>
        </span>

        <figure className="hero-frame" ref={frameRef} data-cms-section="home.corner-1">
          <div className="hero-pics">
            {photos.map((photo, index) => (
              <img
                key={photo.path}
                className="hero-pic"
                src={photo.slot.src}
                alt={index === 0 ? photo.slot.alt : ''}
                aria-hidden={index === 0 ? undefined : 'true'}
                style={{ ...photo.style, '--a': photo.from, '--b': photo.to }}
                width="1080"
                height="1440"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchpriority={index === 0 ? 'high' : undefined}
                decoding="async"
              />
            ))}
          </div>
          <div className="hero-marks" aria-hidden="true"><i /><i /><i /><i /></div>
          <figcaption className="hero-caption">
            {photos.map((photo) => (
              <span key={photo.path} style={{ '--a': photo.from, '--b': photo.to }}>{photo.caption}</span>
            ))}
          </figcaption>
        </figure>

        <span className="hero-word hero-word--r beat" data-beat="0 0.48" aria-hidden="true">corner.</span>

        <div className="hero-after beat" data-beat="0 0.48">
          {/* phones get the same promise in half the words, so the photo keeps the screen */}
          {phone ? (
            <p className="hero-sub">
              We coach people to lose fat, get stronger and feel better in their own skin, with <b>Jake Dedert</b> in Adelaide or online.
            </p>
          ) : (
            <p className="hero-sub">
              We coach people in Adelaide and online who want to lose fat, get stronger or feel better in
              their own skin. In person with <b>Jake Dedert</b> at a private studio in Thebarton, or from anywhere through our coaching app.
            </p>
          )}
          <FindYourFitLink className="hero-cta" data-cta>
            Find Your Fit <span aria-hidden="true" className="hero-cta-arrow" />
          </FindYourFitLink>
        </div>

        <div className="hero-room" aria-hidden="true" />

        <p className="hero-line beat" data-beat="0.78 1">
          We coach people who will never step on a stage, and people who will. <span>Either way, Jake writes your plan and reads your check-ins himself.</span>
        </p>
      </div>
    </section>
  )
}
