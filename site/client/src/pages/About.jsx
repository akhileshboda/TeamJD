import { useRef } from 'react'
import AboutSplit from '../components/about/AboutSplit'
import { AboutJake, AboutResults, AboutClose } from '../components/about/AboutBody'
import { useContent } from '../hooks/useContent'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/about.css'

// About (docs/redesign/ABOUT-BRIEF.md §5c): four acts about Jake and the results he brings, in Home's
// system. 1 the split, 2 Jake, 3 his clients' results (from the CMS), 4 the close. The shared footer
// follows (Layout.jsx).
export default function About() {
  usePageMeta({ page: 'about' })
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const { data: results } = useContent('results')
  return (
    <div className="jd-home jd-about" ref={rootRef}>
      <AboutSplit />
      <AboutJake />
      <AboutResults results={results || []} />
      <AboutClose />
    </div>
  )
}
