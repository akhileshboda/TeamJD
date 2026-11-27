import { Suspense, useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Nav from './Nav'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'
import PageViewTracker from './PageViewTracker'
import ServiceFinder from './ServiceFinder'
import RouteLoading from './RouteLoading'
import { useContent } from '../hooks/useContent'
import { FindYourFitSessionProvider } from '../context/FindYourFitSession'
import { dismissBootLoader } from '../utils/bootLoader'

// Mounts with the first page (it sits inside the page's Suspense), so the first-load
// screen lifts only once that page has rendered.
// It also starts loading the other pages in the background (onReady, App.jsx preloadPages).
function PageReady({ onReady }) {
  useEffect(() => { dismissBootLoader(); onReady?.() }, [onReady])
  return null
}

export default function Layout({ children, onReady }) {
  const { data: services, loading, error } = useContent('services')
  const { pathname } = useLocation()

  // The landing page restyles the shared nav (styles/home.css). Set the class from the route,
  // not from Home itself, so the nav never flashes its old style while Home is loading.
  useLayoutEffect(() => {
    const html = document.documentElement
    html.classList.toggle('route-home', pathname === '/')
    return () => html.classList.remove('route-home')
  }, [pathname])

  return (
    <FindYourFitSessionProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollToTop />
      <PageViewTracker />
      <Nav />
      {/* The footer waits with the page, so it never flashes in before the content. */}
      <Suspense fallback={<main id="main" tabIndex={-1}><RouteLoading /></main>}>
        <main id="main" tabIndex={-1}>{children}</main>
        <PageReady onReady={onReady} />
        {/* Home ends on its own finale, which carries the footer's links. */}
        {pathname === '/' ? null : <Footer />}
      </Suspense>
      <ServiceFinder services={services || []} loading={loading} error={error} />
    </FindYourFitSessionProvider>
  )
}
