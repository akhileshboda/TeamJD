import HomeStats from './HomeStats'

// The visit numbers in full (Home shows one line of them and the top sources).
// What's new lives on its own page.
export default function SiteNumbers() {
  return (
    <div className="jd-home-page">
      <h1 className="jd-page-title">Site numbers</h1>
      <HomeStats />
    </div>
  )
}
