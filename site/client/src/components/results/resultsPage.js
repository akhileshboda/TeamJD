import { filterAndSortResults, getResultsParams, resultAudience } from '../../utils/resultsLibrary'

// The Results page (docs/redesign/RESULTS-BRIEF.md): the whole CMS library in two chapters,
// everyday first, then the stage. These helpers keep the page's rules out of its markup.

// Results saved before a result named its service take it from their category.
const SERVICE_BY_CATEGORY = {
  competition: 'competition-prep',
  posing: 'posing-only',
  online: 'online-coaching',
  training: 'personal-training',
}

export function resultServiceId(result) {
  return result?.serviceId || SERVICE_BY_CATEGORY[result?.category] || ''
}

// Chapter one is everyday and transformation results; chapter two is the stage.
export function chapterOf(result) {
  return resultAudience(result) === 'competitor' ? 'stage' : 'everyday'
}

// "Gabi, Ms Swimsuit overall 2026" → who "Gabi", what "Ms Swimsuit overall 2026".
export function resultLabel(result) {
  const [who, ...rest] = String(result?.caption || '').split(', ')
  if (rest.length) return { who, what: rest.join(', ') }
  return { who: result?.caption || result?.name || 'Client result', what: result?.duration || '' }
}

// Real numbers from the CMS for the opening: never typed in by hand.
export function libraryCounts(results = []) {
  const stage = results.filter((result) => chapterOf(result) === 'stage').length
  return { total: results.length, everyday: results.length - stage, stage }
}

// One pill per service that has at least one result, in the services' own order. A service with
// no results never shows, so the filter can't lead to an empty page.
export function serviceFilters(results = [], services = []) {
  const counts = new Map()
  results.forEach((result) => {
    const id = resultServiceId(result)
    if (id) counts.set(id, (counts.get(id) || 0) + 1)
  })
  const known = services.filter((service) => counts.has(service.id))
    .map((service) => ({ id: service.id, name: service.name, count: counts.get(service.id) }))
  // a result whose service is hidden from the site still filters by its id, under the result's own name
  const named = new Set(known.map((item) => item.id))
  const rest = [...counts.keys()].filter((id) => !named.has(id)).map((id) => ({
    id,
    name: results.find((result) => resultServiceId(result) === id)?.location || id,
    count: counts.get(id),
  }))
  return [...known, ...rest]
}

// Every link the old library page made still works: ?view= opens a story, ?category= becomes the
// matching service, ?audience=, ?q= and ?sort= still narrow the list, and ?page= is ignored now
// the whole library shows at once.
export function readParams(searchParams, filters) {
  const legacy = getResultsParams(searchParams)
  const ids = new Set(filters.map((item) => item.id))
  const asked = searchParams.get('service') || ''
  const fromCategory = SERVICE_BY_CATEGORY[legacy.category] || ''
  const service = ids.has(asked) ? asked : (!asked && ids.has(fromCategory) ? fromCategory : '')
  return {
    service,
    query: legacy.query,
    audience: legacy.audience,
    // a category that maps to a service is the service filter; one that doesn't (lifestyle) still narrows
    category: service && service === fromCategory ? 'all' : legacy.category,
    sort: legacy.sort,
  }
}

export function visibleResults(results = [], params) {
  const narrowed = filterAndSortResults(results, {
    query: params.query,
    audience: params.audience,
    category: params.category,
    sort: params.sort,
  })
  const shown = params.service ? narrowed.filter((result) => resultServiceId(result) === params.service) : narrowed
  return {
    everyday: shown.filter((result) => chapterOf(result) === 'everyday'),
    stage: shown.filter((result) => chapterOf(result) === 'stage'),
  }
}
