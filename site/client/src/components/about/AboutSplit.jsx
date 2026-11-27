import FindYourFitLink from '../FindYourFitLink'
// AI portrait of Jake, generated in Flow from three of his real photos, hairline corrected to match
// them (scene-09-v2; Akhil, 2026-11-27). Log: docs/redesign/explore/about-direction/ledger.md.
// It may ship only once Jake has approved it (SITE-DIRECTION.md, Photos). If he doesn't, swap back to
// the real cut-out, ../../assets/about/jake-cutout.webp (800×1035, face at 64% across).
import jakePortrait from '../../assets/about/jake-portrait-ai.webp'

// About's opening (ABOUT-BRIEF.md §5b, locked 2026-11-27): the screen split in two registers.
// Dark on the left is the stage, light on the right is everyday coaching, and Jake stands on the
// seam. It is a kit act (kit/acts.js): as you scroll, the dark half slides out to the left carrying its
// line, the light takes the screen and Jake steps into it (--s in about.css, 0 → 1). The nav turns light
// once the dark band under it has gone (data-dark-until, hooks/useNavTone.js).
export default function AboutSplit() {
  return (
    <section className="act about-split-act" data-act data-stage="none" data-span="2.2" data-tone="dark" aria-labelledby="about-title">
      <div className="stage about-split" data-dark-until="0.74">
        <span className="about-split-panel" aria-hidden="true" />
        <span className="about-split-band" aria-hidden="true" />
        <h1 id="about-title" className="jd-display about-split-title">
          <span className="about-split-dark">I competed natural.</span>{' '}
          <span className="about-split-light">I coach the same way.</span>
        </h1>
        <img
          className="about-split-jake"
          src={jakePortrait}
          alt="Jake Dedert, smiling, in a Team JD tee"
          width="1217"
          height="1600"
          fetchpriority="high"
          decoding="async"
        />
        <div className="about-split-aside">
          <p>I&rsquo;m Jake Dedert. I coach in person at Form First in Thebarton, and online.</p>
          <FindYourFitLink className="jd-cta" data-cta>
            Find Your Fit <span aria-hidden="true" className="jd-arrow" />
          </FindYourFitLink>
        </div>
      </div>
    </section>
  )
}
