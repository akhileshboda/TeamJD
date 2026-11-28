import FindYourFitLink from '../FindYourFitLink'
// Jake as an athlete, cut out (docs/redesign/tools/cut.swift + cutclean.py) from his real photo
// `jake-hero`. Not generated, so it needs no approval to ship.
import jakeAthlete from '../../assets/services/jake-athlete.webp'

// Services' opening (SERVICES-BRIEF.md, locked frame H): the far end of the path. Jake as an athlete on
// graphite under a soft light, the gym small where the path starts. It is a kit act (kit/acts.js): as
// you scroll, personal training, the first act, rises over it in the ice room (services.css).
export default function ServicesOpening() {
  return (
    <section className="act svc-open-act" data-act data-stage="none" data-span="1.6" data-tone="dark" aria-labelledby="services-title">
      <div className="stage svc-open">
        <span className="svc-open-glow" aria-hidden="true" />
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
