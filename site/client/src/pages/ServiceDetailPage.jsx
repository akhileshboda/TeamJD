import { useRef } from 'react'
import { useParams } from 'react-router-dom'
import NotFound from './NotFound'
import CompetitionPrepAccessGate from '../components/CompetitionPrepAccessGate'
import ServiceOpening from '../components/service/ServiceOpening'
import { ServiceWall, serviceResults } from '../components/service/ServiceActs2'
import ServiceSession from '../components/service/ServiceSignatures'
import ServiceQuestions from '../components/service/ServiceQuestions'
import { startStill } from '../components/service/photos'
import ServiceStart from '../components/service/ServiceStart'
import ServiceNext from '../components/service/ServiceNext'
import { DARKEST, DIM_ICE, GRAPHITE, ICE, stepFor } from '../components/service/path'
import { isPreviewWindow, useContent } from '../hooks/useContent'
import { useFindYourFitSession } from '../context/FindYourFitSession'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/service-detail.css'
import '../styles/service-detail-tablet.css'
import '../styles/service-detail-phone.css'
import '../styles/service-acts.css'
import '../styles/service-signatures.css'

// The four service pages (docs/redesign/SERVICE-DETAIL-BRIEF.md): the full chapter of one service, in
// Home's system, as a room on the Services page's path. Four acts: the opening in the service's tone,
// what it's actually like, proof from its own clients (hidden when it has none), then the questions
// answered and the one action with the price last. A type-only band in the next room's tone closes it. Every word comes from the CMS service; headlines
// are code, as on Home.
export default function ServiceDetailPage() {
  const { slug } = useParams()
  const { data: services } = useContent('services')
  const { data: results } = useContent('results')
  const { canViewCompetitionPrep } = useFindYourFitSession()
  const service = services?.find((candidate) => candidate.slug === slug)
  // An unknown slug is a real 404 (the server answers 404 too), not a redirect.
  const missing = Boolean(services) && !service
  usePageMeta({
    title: missing ? 'Page Not Found' : service?.name,
    description: service?.short_description,
    noindex: missing,
  })

  // The services arrive with the page (App.jsx lazyPage), so this only shows if they are slow or fail.
  if (!services) {
    return (
      <div className="jd-home jd-svd jd-svd--loading" role="status">
        <span className="sr-only">Loading service</span>
      </div>
    )
  }
  if (!service) return <NotFound />

  // Competition prep keeps its Find Your Fit checkpoint; the dashboard preview always shows the page.
  if (service.application_required && !canViewCompetitionPrep && !isPreviewWindow()) {
    return <CompetitionPrepAccessGate service={service} services={services} />
  }

  // A new key per service, so moving between rooms boots the scroll runtime afresh.
  return <ServiceChapter key={service.id} service={service} services={services} results={results || []} />
}

// Each service page is its own chapter (redone 2026-11-29 after Akhil rejected the list acts twice and
// the diagram acts once): every page leads with Jake doing that service, in a photo, then its own proof.
//   personal training: the session at Form First.
//   online coaching:   the check-in, then their check-ins.
//   posing:            the mirror, then the stage photos it changes to.
//   competition prep:  prep at Form First, then their show days.
function ServiceChapter({ service, services, results }) {
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const step = stepFor(service)
  if (!step) return <NotFound />
  const proof = serviceResults(results, service)
  const startId = 'how-it-starts'
  let acts
  let open
  let startTone
  if (service.id === 'personal-training') {
    acts = [
      <ServiceSession key="s" id="svd-session" service={service} tone={DIM_ICE} />,
      <ServiceQuestions key="q" id="svd-questions" service={service} tone={ICE} />,
    ]
    open = { open: ICE, inside: DIM_ICE }
    startTone = DIM_ICE
  } else if (service.id === 'online-coaching') {
    acts = [
      <ServiceSession key="s" id="svd-session" service={service} tone={ICE} />,
      <ServiceWall key="w" id="svd-checkins" title="Their check-ins." results={proof} tone={GRAPHITE} />,
      <ServiceQuestions key="q" id="svd-questions" service={service} tone={ICE} />,
    ]
    open = { open: DIM_ICE, inside: ICE }
    startTone = DIM_ICE
  } else if (service.id === 'posing-only') {
    acts = [
      <ServiceSession key="s" id="svd-session" service={service} tone={DARKEST} split />,
      <ServiceWall key="w" id="svd-stage" title="Their stage." results={proof} tone={GRAPHITE} />,
      <ServiceQuestions key="q" id="svd-questions" service={service} tone={proof.length ? DARKEST : GRAPHITE} />,
    ]
    open = { open: GRAPHITE, inside: DARKEST }
    startTone = proof.length ? GRAPHITE : DARKEST
  } else {
    acts = [
      <ServiceWall key="w" id="svd-showdays" title="Their show days." results={proof} tone={GRAPHITE} />,
      <ServiceSession key="s" id="svd-session" service={service} tone={DARKEST} />,
      <ServiceQuestions key="q" id="svd-questions" service={service} tone={GRAPHITE} />,
    ]
    open = { open: DARKEST, inside: GRAPHITE }
    startTone = DARKEST
  }
  return (
    <div className={`jd-home jd-svd jd-svd--${service.id}`} ref={rootRef}>
      <ServiceOpening service={service} services={services} step={step} tones={open} startId={startId} />
      {acts}
      <ServiceStart id={startId} service={service} services={services} step={step} tone={startTone} photo={startStill(service)} />
      <ServiceNext service={service} services={services} />
    </div>
  )
}
