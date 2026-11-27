import { Link } from 'react-router-dom'
import { usePhone } from '../../hooks/usePhone'

const R2 = (import.meta.env.VITE_R2_ASSET_BASE_URL || 'https://jake-site-assets.akhileshboda.com').replace(/\/+$/, '')

// The second path: the stage, after the everyday work. Rachel's silhouette carries no sponsor
// logos, so it reads as the stage itself rather than one show.
export default function HomeStage() {
  const phone = usePhone()
  return (
    <section className="home-stage" data-tone="dark" aria-labelledby="home-stage-title">
      <figure className="home-stage-half">
        <img
          src={`${R2}/cms/development/instagram-client-rachelaccadia-2025-12-20-04.webp`}
          alt="Rachel in silhouette on stage, lit from behind through stage smoke"
          loading="lazy"
          decoding="async"
        />
        <figcaption>Rachel, Wellness and Sports overalls, ICN.</figcaption>
      </figure>
      <div className="home-stage-copy">
        <h2 id="home-stage-title" className="jd-display">When a client wants a stage, we take them <span className="home-stage-hl">the whole way.</span></h2>
        {/* phones: the same facts in fewer words */}
        {phone ? (
          <p>Natural bodybuilding prep, posing, peak week and show day, planned with you from the first check-in. Most preps run 12 to 24 weeks, after a year or two of steady training. In 2025 Jake took three athletes to ICN Nationals, and our clients have won overall titles at ICN South Australia.</p>
        ) : (
          <p>Natural bodybuilding, prep, posing, peak week and show day, planned with you from the first check-in. Most preps run 12 to 24 weeks, and you&rsquo;ll want a year or two of steady training behind you first. In 2025 Jake took three athletes to ICN Nationals, and our clients have won overall titles at ICN South Australia.</p>
        )}
        <ul className="home-stage-paths">
          <li><Link to="/services/competition-preparation">Competition preparation <span>From the first check-in to show day</span></Link></li>
          <li><Link to="/services/posing-only">Posing <span>Your angles, transitions and stage presence</span></Link></li>
        </ul>
        <blockquote>
          &ldquo;From the hard work of ticking every box and dedication behind the scenes, I did it, I stepped on stage.&rdquo;
          <cite>Sarah, ICN SA and Nationals</cite>
        </blockquote>
      </div>
    </section>
  )
}
