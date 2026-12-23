import { useRef } from 'react'
import AboutSplit from '../components/about/AboutSplit'
import { AboutJake, AboutStage, AboutClose } from '../components/about/AboutBody'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import '../styles/home.css'
import '../styles/about.css'

// About (docs/redesign/ABOUT-BRIEF.md §5c), centred on Jake (Akhil, 2026-11-29): 1 the split, 2 Jake at
// work, 3 his own stage, 4 the close. The shared footer
// follows (Layout.jsx).
export default function About() {
  usePageMeta({ page: 'about' })
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  return (
    <div className="jd-home jd-about" ref={rootRef}>
      <AboutSplit />
      <AboutJake />
      <AboutStage />
      <AboutClose />
    </div>
  )
}
