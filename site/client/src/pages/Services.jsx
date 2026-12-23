import { useRef } from 'react'
import ServicesOpening from '../components/services/ServicesOpening'
import ServiceActs from '../components/services/ServiceActs'
import { useContent } from '../hooks/useContent'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/services.css'

// Services (docs/redesign/SERVICES-BRIEF.md): a deeper chapter of Home's services list, in Home's
// system. The opening is the far end of the path (Jake as an athlete); then the four services walk it
// from the start, each a step darker. Everything about a service comes from the CMS.
export default function Services() {
  usePageMeta({ page: 'services' })
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const { data: services } = useContent('services')
  const { data: results } = useContent('results')
  return (
    <div className="jd-home jd-services" ref={rootRef}>
      <ServicesOpening />
      <ServiceActs services={services || []} results={results || []} />
    </div>
  )
}
