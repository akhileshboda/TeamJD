import { useState } from 'react'
import { Link } from 'react-router-dom'
import Lightbox from '../Lightbox'
import Framed from './Framed'
import { framedImageStyle, useAssets, useMedia } from '../../hooks/useAssets'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// Jake as an athlete and as a coach, in one scattered collage (Lando's move). The tiles drift a
// little while on screen; hover lifts and magnifies one, and a click opens it full size. The lead coach photo
// is the "Meet Jake" spot, which Jake can replace from the dashboard. Copy is a draft for Jake.
const SHOTS = [
  { caption: 'Jake on stage at an ICN show.', asset: 'jake-posing', pos: '50% 20%', alt: 'Jake Dedert posing on stage at an ICN show' },
  { caption: 'Matt, with Jake at his first IFBB show.', slot: true, src: `${R2}/cms/development/instagram-jake-teamjd-2025-09-25-01.webp`, pos: '50% 18%', alt: 'Jake with his arm around Matt, who is holding his medals' },
  { caption: 'Jake training.', asset: 'gallery-social-facebook-gym-2019', pos: '50% 30%', alt: 'Jake in the gym' },
  { caption: 'With a new pro card at ICN Nationals 2025.', src: `${R2}/cms/development/instagram-jake-teamjd-2025-06-28-01.webp`, pos: '50% 20%', alt: 'Jake with a client holding her new pro card at ICN Nationals' },
  { caption: 'Two clients with Jake at ICN Nationals 2025.', src: `${R2}/cms/development/instagram-jake-teamjd-2025-06-28-03.webp`, pos: '50% 20%', alt: 'Jake standing between two of his clients at ICN Nationals' },
  { caption: 'Jake Dedert.', asset: 'gallery-social-facebook-studio-portrait-2019', pos: '50% 25%', alt: 'Studio portrait of Jake Dedert' },
]

export default function HomeJake() {
  const media = useMedia()
  const resolveAsset = useAssets()
  const lead = media('home.about-photo', SHOTS[1].src, SHOTS[1].alt)
  const [open, setOpen] = useState(null)

  return (
    <section className="home-jake" data-tone="light" data-cms-section="home.about-photo" aria-labelledby="home-jake-title">
      <div className="home-jake-head">
        <h2 id="home-jake-title" className="jd-display">I coach people who want to look and feel different.</h2>
        <div className="home-jake-cols">
          <p>Some of my clients want a stage. Others want to lose weight, get strong again after an injury, or feel good in their clothes.</p>
          <p>I won Overall Men&rsquo;s Physique at the ICN SA Titles in 2017, so I know what the work asks of you. Whatever you&rsquo;re after, I write your plan, read your check-ins and answer your messages.</p>
          <div className="home-jake-meta">
            <span><b>Jake Dedert</b>, in person at Form First, Thebarton, and online</span>
            <Link className="jd-link" to="/about">More about Jake</Link>
          </div>
        </div>
      </div>
      <div className="home-jake-collage" data-live>
        {SHOTS.map((shot, index) => {
          const isLead = shot.slot
          const src = isLead ? lead.src : shot.asset ? resolveAsset(`/api/assets/${shot.asset}`) : shot.src
          const alt = isLead ? lead.alt : shot.alt
          const style = isLead && lead.replaced ? framedImageStyle(lead) : { objectPosition: shot.pos }
          return (
            <button
              type="button"
              key={shot.alt}
              className={`home-jake-tile j${index + 1}`}
              aria-label={`${alt}. Open larger`}
              onClick={(event) => setOpen({ src, alt, caption: shot.caption, trigger: event.currentTarget })}
            >
              <Framed src={src} alt="" style={style} />
            </button>
          )
        })}
      </div>
      <Lightbox image={open} onClose={() => setOpen(null)} />
    </section>
  )
}
