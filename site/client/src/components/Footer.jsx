import SiteFoot from './SiteFoot'
import '../styles/home.css'

// Every page but Home ends here (Home's finale carries the same foot, Layout.jsx). The same links,
// socials and legal line as Home, in Home's dark register.
export default function Footer() {
  return (
    <footer className="jd-home site-footer" data-tone="dark" role="contentinfo">
      <SiteFoot />
    </footer>
  )
}
