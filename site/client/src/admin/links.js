// Where an item lives in the dashboard, for links from lists, usage panels and
// the "not live" panel.
const SECTION_PATHS = { results: 'results', services: 'services', faqs: 'faqs' }

export function adminLinkFor(collection, id) {
  if (collection === 'placements') {
    // Slot ids are page.spot, services.<slug>.spot for service pages, or services-page.spot and
    // results-page.spot for the Services and Results pages (their dashboard keys come from their paths).
    const [first, second] = String(id).split('.')
    if (first === 'services-page') return '/admin/pages/services'
    if (first === 'results-page') return '/admin/pages/results'
    return `/admin/pages/${first === 'services' ? second : first}`
  }
  return `/admin/${SECTION_PATHS[collection] || collection}/${id}`
}
