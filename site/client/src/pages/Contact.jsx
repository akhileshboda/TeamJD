import { useRef } from 'react'
import { ContactBook, ContactOpening, ContactVisit, ContactWrite } from '../components/contact/ContactActs'
import { useContent } from '../hooks/useContent'
import { usePageMeta } from '../hooks/usePageMeta'
import { useKit } from '../hooks/useKit'
import { useNavTone } from '../hooks/useNavTone'
import { useSettings } from '../hooks/useSettings'
import '../styles/home.css'
import '../styles/contact.css'

// Contact (docs/redesign/CONTACT-BRIEF.md): Find Your Fit first, then where Form First is, how to reach
// Jake, and a booking link for each service. Contact details come from the dashboard's settings and the
// services from the CMS. The shared footer follows (Layout.jsx).
export default function Contact() {
  usePageMeta({ page: 'contact' })
  const rootRef = useRef(null)
  useKit(rootRef)
  useNavTone(rootRef)
  const { contact } = useSettings()
  const { data: services } = useContent('services')
  return (
    <div className="jd-home jd-contact" ref={rootRef}>
      <ContactOpening />
      <ContactVisit services={services || []} />
      <ContactWrite contact={contact} />
      <ContactBook services={services || []} />
    </div>
  )
}
