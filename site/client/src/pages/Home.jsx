import { useRef } from 'react'
import HomeHero from '../components/home/HomeHero'
import HomeResults from '../components/home/HomeResults'
import HomeSteps from '../components/home/HomeSteps'
import HomeServices from '../components/home/HomeServices'
import HomeStage from '../components/home/HomeStage'
import HomeJake from '../components/home/HomeJake'
import HomeFaq from '../components/home/HomeFaq'
import HomeFinale from '../components/home/HomeFinale'
import { useContent } from '../hooks/useContent'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/home-tablet.css'
import '../styles/home-phone.css'

// The landing page (site/docs/redesign/BRIEF.md): "In your corner". Everyday change first, the
// stage second. Services, results and FAQs come from the CMS; the headlines are code.
export default function Home() {
  usePageMeta({ page: 'home' })
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const { data: services } = useContent('services')
  const { data: faqs } = useContent('faqs')
  const { data: results } = useContent('results')

  return (
    <div className="jd-home" ref={rootRef}>
      <HomeHero />
      <HomeResults results={results || []} />
      <HomeSteps />
      <HomeJake />
      <HomeServices services={services || []} />
      <HomeStage />
      <HomeFaq faqs={faqs || []} />
      <HomeFinale results={results || []} />
    </div>
  )
}
