import { Link } from 'react-router-dom'
import FindYourFitLink from '../FindYourFitLink'

// The close: type only, on the darkest step of the ladder. One action.
export default function ResultsClose() {
  return (
    <section className="res-close" data-tone="dark" aria-labelledby="res-close-title">
      <h2 id="res-close-title" className="jd-display">What will yours look like?</h2>
      <div className="res-close-act">
        <p>Yours starts with a free 15&#8209;minute call with Jake.</p>
        <div>
          <FindYourFitLink className="jd-cta" data-cta>
            Find Your Fit <span aria-hidden="true" className="jd-arrow" />
          </FindYourFitLink>
          <Link className="jd-link" to="/services">See the services</Link>
        </div>
      </div>
    </section>
  )
}
