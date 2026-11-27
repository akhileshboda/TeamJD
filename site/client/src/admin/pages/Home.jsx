import NeedsYou from '../components/NeedsYou'
import WhatsNew from '../components/WhatsNew'
import HomeStats from './HomeStats'

// What the site is waiting on Jake for comes first, then How the site is doing:
// the period, What's new and the numbers.
export default function Home() {
  return (
    <div className="jd-home-page">
      <NeedsYou />
      <HomeStats whatsNew={<WhatsNew />} />
    </div>
  )
}
