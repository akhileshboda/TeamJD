import { Link } from 'react-router-dom'
import Framed from '../home/Framed'
import FindYourFitLink from '../FindYourFitLink'
import { framedImageStyle, useMedia } from '../../hooks/useAssets'
const jakePortrait = 'https://jake-site-assets.akhileshboda.com/site-assets/home/jake-hero.webp'
const jakeCompeting = 'https://jake-site-assets.akhileshboda.com/site-assets/gallery/gallery-social-facebook-stage-2022.webp'

// Each real photo has one job: biography, competing, then supporting an athlete.
export function AboutJake() {
  return (
    <section className="about-jake" data-tone="light" aria-labelledby="about-jake-title">
      <figure className="about-jake-pic">
        <Framed src={jakePortrait} alt="Jake posing in a gym" />
      </figure>
      <div className="about-jake-body" data-reveal>
        <h2 id="about-jake-title" className="jd-display">Every plan is mine.</h2>
        <p className="about-jake-lead">
          Your program, your food and every answer to your check-ins come from me, never from a template.
        </p>
        <p>
          Some of my clients are building to a stage. Others want to lose fat, get strong again or feel at home in their body. Each of them gets the standard I held myself to on stage.
        </p>
        <p className="about-jake-where">In person at Form First, a private studio in Thebarton, or online through our coaching app with a video call every fortnight.</p>
      </div>
    </section>
  )
}

// Act 3: Jake's own stage, in his real photos: competing himself, then beside his athletes. The facts are
// the confirmed ones (SITE-DIRECTION.md). Photos of Jake carry no captions with names or years.
export function AboutStage() {
  const media = useMedia()
  const beside = media('about.jake-1', '/api/assets/jake-stage', 'Jake and an athlete celebrating on stage, both with an arm raised')
  return (
    <section className="about-stage" data-tone="dark" aria-labelledby="about-stage-title">
      <figure className="about-stage-me">
        <Framed src={jakeCompeting} alt="Jake and another competitor posing on stage" style={{ objectPosition: '50% 0%' }} />
      </figure>
      <div className="about-stage-copy" data-reveal>
        <h2 id="about-stage-title" className="jd-display">I&rsquo;ve stood <em>on that stage.</em></h2>
        <p>
          I won Overall Men&rsquo;s Physique at the ICN SA Titles in 2017, and placed second in Men&rsquo;s Physique Tall at the Adelaide Classic the same year.
        </p>
        <figure className="about-stage-beside" data-cms-section={beside.slotId}>
          <Framed src={beside.src} alt={beside.alt} style={framedImageStyle(beside)} />
        </figure>
        <p>
          Now I stand beside it. In 2025 I took three athletes to ICN Nationals.
        </p>
        <Link className="jd-link" to="/results">Every client&rsquo;s story</Link>
      </div>
    </section>
  )
}

// The closing invitation needs no second copy of Jake’s portrait.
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
