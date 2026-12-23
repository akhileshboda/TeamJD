import FindYourFitLink from '../FindYourFitLink'
import { useAssets } from '../../hooks/useAssets'

// Real photos verified in the live Contact gallery, 18 December 2026.
// Keep the two-frame opening without depicting generated coaching sessions.

// Services' opening: the headline on graphite, and on the right training and the stage,
// one above the other. It is
// a kit act (kit/acts.js): as you scroll, personal training, the first act, rises over it (services.css).
export default function ServicesOpening() {
  const resolveAsset = useAssets()
  return (
    <section className="act svc-open-act" data-act data-stage="none" data-span="1.6" data-tone="dark" aria-labelledby="services-title">
      <div className="stage svc-open">
        <div className="svc-open-head">
          <h1 id="services-title" className="jd-display svc-open-title">From your first session to show day.</h1>
          <p className="svc-open-sub">
            You might want to feel stronger, drop a few kilos or finally step on a stage. We start from where you are now and go as far as you want to take it.
          </p>
        </div>
        <div className="svc-open-pics">
          <figure className="svc-open-pic">
            <img src={resolveAsset('/api/assets/gallery-social-facebook-training-detail-2019')} alt="Side profile of Jake training in a gym" width="1376" height="768" fetchpriority="high" decoding="async" />
          </figure>
          <figure className="svc-open-pic">
            <img src={resolveAsset('/api/assets/gallery-social-facebook-stage-2022')} alt="Jake standing with another physique competitor on stage" width="1376" height="768" decoding="async" />
          </figure>
        </div>
        <div className="svc-open-start">
          <div>
            <FindYourFitLink className="jd-cta" data-cta>
              Find Your Fit <span aria-hidden="true" className="jd-arrow" />
            </FindYourFitLink>
          </div>
        </div>
      </div>
    </section>
  )
}
