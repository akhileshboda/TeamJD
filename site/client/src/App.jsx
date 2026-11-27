import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import RouteLoading from './components/RouteLoading'
import { preloadContent } from './hooks/useContent'
import { fontsReady } from './utils/fontsReady'

// A page, the content it shows and the site font arrive together, so the page
// renders complete on its first paint instead of swapping a placeholder for the
// real layout (which made service pages jump while they loaded) or rewrapping
// headings when the font lands. Only the first visit waits on the font.
// Each page can also be fetched ahead of time: once the first page is up, the rest load quietly in the
// background (preloadPages, called from Layout), so moving between pages is instant.
const pageLoaders = []
function lazyPage(load, ...collections) {
  let pending = null
  const fetchPage = () => {
    pending = pending || Promise.all([load(), preloadContent(...collections), fontsReady()]).then(([module]) => module)
    return pending
  }
  pageLoaders.push(fetchPage)
  return lazy(fetchPage)
}

function preloadPages() {
  const run = () => pageLoaders.forEach((fetchPage) => fetchPage().catch(() => null))
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 })
  else setTimeout(run, 1500)
}

const Home = lazyPage(() => import('./pages/Home'), 'services', 'faqs', 'results')
const About = lazyPage(() => import('./pages/About'), 'results')
const Services = lazyPage(() => import('./pages/Services'), 'services')
const ServiceDetailPage = lazyPage(() => import('./pages/ServiceDetailPage'), 'services', 'results')
const Results = lazyPage(() => import('./pages/Results'), 'results', 'services')
const Contact = lazyPage(() => import('./pages/Contact'), 'settings', 'services')
const Privacy = lazyPage(() => import('./pages/Privacy'), 'settings')
const NotFound = lazyPage(() => import('./pages/NotFound'), 'settings')
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <Routes>
      {/* Jake's dashboard is a tool, not a site page: no site nav, footer or funnels. */}
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<RouteLoading />}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route
        path="*"
        element={
          <Layout onReady={preloadPages}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/results" element={<Results />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  )
}
