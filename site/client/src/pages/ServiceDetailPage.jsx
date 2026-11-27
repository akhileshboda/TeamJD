import { useRef } from 'react'
import { useParams } from 'react-router-dom'
import NotFound from './NotFound'
import CompetitionPrepAccessGate from '../components/CompetitionPrepAccessGate'
import ServiceOpening from '../components/service/ServiceOpening'
import ServiceInside from '../components/service/ServiceInside'
import ServiceProof, { serviceResults } from '../components/service/ServiceProof'
import ServiceStart from '../components/service/ServiceStart'
import ServiceNext from '../components/service/ServiceNext'
import { actTones, stepFor } from '../components/service/path'
import { isPreviewWindow, useContent } from '../hooks/useContent'
import { useFindYourFitSession } from '../context/FindYourFitSession'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/service-detail.css'
import '../styles/service-detail-tablet.css'
import '../styles/service-detail-phone.css'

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

function ServiceChapter({ service, services, results }) {
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const step = stepFor(service)
  if (!step) return <NotFound />
  const proof = serviceResults(results, service)
  const tones = actTones(step, proof.length > 0)
  const startId = 'how-it-starts'
  return (
    <div className={`jd-home jd-svd jd-svd--${service.id}`} ref={rootRef}>
      <ServiceOpening service={service} services={services} step={step} tones={tones} startId={startId} />
      <ServiceInside service={service} step={step} tone={tones.inside} />
      <ServiceProof service={service} step={step} tone={tones.proof} results={proof} />
      <ServiceStart id={startId} service={service} services={services} step={step} tone={tones.start} />
      <ServiceNext service={service} services={services} />
    </div>
  )
}
