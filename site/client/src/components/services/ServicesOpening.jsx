import Framed from '../home/Framed'
import FindYourFitLink from '../FindYourFitLink'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
// Jake as an athlete, cut out (docs/redesign/tools/cut.swift + cutclean.py) from his real photo
// `jake-hero`. Not generated, so it needs no approval to ship.
import jakeAthlete from '../../assets/services/jake-athlete.webp'

// Services' opening (SERVICES-BRIEF.md, locked frame H): the far end of the path. Jake as an athlete on
// graphite under a soft light, the gym small where the path starts. It is a kit act (kit/acts.js): as
// you scroll, the light comes up (--e in services.css) and hands over to personal training, the first
// act, in the ice room. The nav turns light with it (data-dark-until, hooks/useNavTone.js).
export default function ServicesOpening() {
  const media = useMedia()
  const start = media('services-page.start', '/api/assets/form-first-thebarton-strength-space', 'The strength floor at Form First in Thebarton')
  return (
    <section className="act svc-open-act" data-act data-stage="none" data-span="1.6" data-tone="dark" aria-labelledby="services-title">
      <div className="stage svc-open" data-dark-until="0.86">
        <span className="svc-open-glow" aria-hidden="true" />
        <span className="svc-open-light" aria-hidden="true" />
        <h1 id="services-title" className="jd-display svc-open-title">From your first session to show day.</h1>
        <img
          className="svc-open-jake"
          src={jakeAthlete}
          alt="Jake Dedert as an athlete, shirtless, in training pants"
          width="306"
          height="861"
          fetchpriority="high"
          decoding="async"
        />
        <div className="svc-open-start">
          <figure data-cms-section={start.slotId}>
            <Framed src={start.src} alt={start.alt} style={framedImageStyle(start)} loading="eager" />
          </figure>
          <div>
            <p>
              <b>Personal training</b> at Form First, <b>online coaching</b> from anywhere, <b>posing</b>, and <b>competition preparation</b>.
            </p>
            <FindYourFitLink className="jd-cta" data-cta>
              Find Your Fit <span aria-hidden="true" className="jd-arrow" />
            </FindYourFitLink>
          </div>
        </div>
      </div>
    </section>
  )
}
