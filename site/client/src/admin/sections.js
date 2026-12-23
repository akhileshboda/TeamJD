import { lazy } from 'react'

// The dashboard's sections. This list drives both the sidebar and the routes, so a
// new section is one entry here plus its page component.

const Home = lazy(() => import('./pages/Home'))
const SiteNumbers = lazy(() => import('./pages/SiteNumbers'))
const ResultsSection = lazy(() => import('./sections/ResultsSection'))
const PagesSection = lazy(() => import('./sections/PagesSection'))
const MediaSection = lazy(() => import('./sections/MediaSection'))
const ServicesSection = lazy(() => import('./sections/ServicesSection'))
const FaqsSection = lazy(() => import('./sections/FaqsSection'))
const ChangelogSection = lazy(() => import('./sections/ChangelogSection'))
const SettingsSection = lazy(() => import('./sections/SettingsSection'))

export const SECTIONS = [
  { id: 'home', path: '', label: 'Home', icon: 'home', element: Home },
  {
    id: 'pages',
    path: 'pages',
    label: 'Photos',
    icon: 'image',
    element: PagesSection,
  },
  {
    id: 'results',
    path: 'results',
    label: 'Results',
    icon: 'trophy',
    group: 'Content',
    element: ResultsSection,
  },
  {
    id: 'services',
    path: 'services',
    label: 'Services',
    title: 'Services and prices',
    icon: 'tag',
    group: 'Content',
    element: ServicesSection,
  },
  {
    id: 'faqs',
    path: 'faqs',
    label: 'Questions',
    icon: 'question',
    group: 'Content',
    element: FaqsSection,
  },
  {
    id: 'media',
    path: 'media',
    label: 'Media library',
    icon: 'image',
    // Reached from Photos; the sidebar marks Photos while it is open.
    navParent: 'pages',
    group: 'Content',
    element: MediaSection,
  },
  {
    id: 'numbers',
    path: 'numbers',
    label: 'Site numbers',
    icon: 'chart',
    group: 'Site',
    element: SiteNumbers,
  },
  {
    id: 'changelog',
    path: 'changelog',
    label: 'What’s new',
    icon: 'bell',
    group: 'Site',
    element: ChangelogSection,
  },
  {
    id: 'settings',
    path: 'settings',
    label: 'Settings',
    icon: 'sliders',
    group: 'Site',
    element: SettingsSection,
  },
]

export function sectionForPath(pathname) {
  const rest = pathname.replace(/^\/admin\/?/, '').split('/')[0]
  return SECTIONS.find((section) => section.path === rest) || null
}

export function groupedSections() {
  const groups = []
  for (const section of SECTIONS) {
    const name = section.group || null
    const last = groups.at(-1)
    if (last && last.name === name) last.sections.push(section)
    else groups.push({ name, sections: [section] })
  }
  return groups
}
