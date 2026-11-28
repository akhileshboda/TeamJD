import { Link } from 'react-router-dom'
import FindYourFitLink from './FindYourFitLink'
import { useFindYourFitSession } from '../context/FindYourFitSession'
import Framed from './home/Framed'
import { useMedia } from '../hooks/useAssets'
import { spotPhoto } from './service/photos'
import { serviceTitle } from '../utils/serviceName'
import '../styles/home.css'
import '../styles/service-detail.css'

export default function CompetitionPrepAccessGate({ service, services = [] }) {
  const {
    completed,
    outcome,
    grantCompetitionPrepPageAccess,
  } = useFindYourFitSession()
  const media = useMedia()
  const photo = spotPhoto(media, service, 'banner')

  const recommendation = outcome?.recommendationSlug
    ? services.find((candidate) => candidate.slug === outcome.recommendationSlug)
    : null

  const heading = !completed
    ? 'Find your fit before exploring competition prep.'
    : outcome.status === 'consult'
      ? 'A conversation with Jake is your recommended next step.'
      : `${recommendation?.name || 'Another coaching path'} is your current match.`

  const copy = !completed
    ? 'Prep asks a lot, and it is not the right first step for everyone. Answer the Find Your Fit questions first, so your next step matches your goal and where your training is today.'
    : outcome.status === 'consult'
      ? 'Your answers suggest that talking through the coaching commitment will be more useful than choosing a service immediately. You can still review Competition Preparation if you want to.'
      : `Find Your Fit currently points you towards ${recommendation?.name || 'a different service'}. You can review that recommendation or continue to the Competition Preparation page anyway.`

  // In the site's system (SERVICE-DETAIL-BRIEF.md): the darkest room, the prep page's own stage photo
  // full height on the right, one filled button.
  return (
    <div className="jd-home jd-svd">
      <section className={`svd-gate${photo ? ' has-photo' : ''}`} data-tone="dark" aria-labelledby="competition-prep-gate-title">
        {photo ? (
          <figure className="svd-gate-pic" data-cms-section={photo.slotId}>
            <Framed src={photo.src} alt={photo.alt} style={photo.pos ? { objectPosition: photo.pos } : undefined} loading="eager" />
          </figure>
        ) : null}
        <h1 id="competition-prep-gate-title" className="jd-display">{heading}</h1>
        <p className="svd-gate-copy">{copy}</p>

        {recommendation && (
          <div className="svd-gate-match">
            <span>Your current match</span>
            <strong className="jd-display">{recommendation.name}</strong>
            <p>{recommendation.short_description}</p>
          </div>
        )}

        <div className="svd-gate-actions">
          <FindYourFitLink className="jd-cta" data-cta>
            {completed ? 'Review Find Your Fit' : 'Start Find Your Fit'} <span aria-hidden="true" className="jd-arrow" />
          </FindYourFitLink>
          <button type="button" className="svd-gate-anyway" onClick={grantCompetitionPrepPageAccess}>
            See {serviceTitle(service.name).toLowerCase()} anyway
          </button>
          <Link className="jd-link" to="/services">Back to all services</Link>
        </div>

        <p className="svd-gate-note">
          You can still look through the prep page. Applying is a separate step, and Jake
          reads every application himself.
        </p>
      </section>
    </div>
  )
}
