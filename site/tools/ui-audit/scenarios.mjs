// What the layout audit visits. Each scenario is a route plus optional setup
// (network mocks, clicks) and the selector that marks "rendered".
//
// `discover` expands one entry into several, by collecting links from a page
// (e.g. every editor reachable from a list).

const ADMIN_SCOPE = '.jd-admin-main'
const PUBLIC_SCOPE = 'main, #root'

const zeroStats = async (route) => {
  const response = await route.fetch()
  const body = await response.json()
  const zero = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? 0 : v]))
  body.current = zero(body.current)
  body.previous = zero(body.previous)
  body.daily = (body.daily || []).map(zero)
  for (const key of Object.keys(body)) if (Array.isArray(body[key]) && key !== 'daily') body[key] = []
  await route.fulfill({ response, json: body })
}

export const ADMIN = [
  { id: 'admin-home', path: '/admin', waitFor: '.jd-dash-grid', scope: ADMIN_SCOPE, fitViewport: { minWidth: 761, minHeight: 700, fill: { content: '.jd-hub-grid', boundary: '.jd-side' } } },
  {
    id: 'admin-home-loading', path: '/admin', waitFor: '.jd-hub-skel', scope: ADMIN_SCOPE, noIdle: true,
    setup: (page) => page.route('**/api/admin/gaps**', () => {}),
  },
  {
    id: 'admin-home-error', path: '/admin', waitFor: '.jd-hub-problem', scope: ADMIN_SCOPE,
    setup: (page) => page.route('**/api/admin/gaps**', (route) => route.fulfill({ status: 500, json: { error: 'Could not load your dashboard. Try again in a minute.' } })),
  },
  {
    id: 'admin-home-no-visits', path: '/admin', waitFor: '.jd-dash-grid', scope: ADMIN_SCOPE, viewports: ['phone', 'wide'],
    setup: (page) => page.route('**/api/admin/stats**', (route) => route.fulfill({ status: 500, json: { error: 'down' } })),
  },
  { id: 'admin-numbers', path: '/admin/numbers', waitFor: '.jd-scoreboard', scope: ADMIN_SCOPE },
  {
    id: 'admin-numbers-empty', path: '/admin/numbers', waitFor: '.jd-scoreboard', scope: ADMIN_SCOPE,
    setup: (page) => page.route('**/api/admin/stats**', zeroStats),
  },
  { id: 'admin-pages', path: '/admin/pages', scope: ADMIN_SCOPE },
  { id: 'admin-pages-editor', discover: { from: '/admin/pages', selector: '.jd-admin-main a[href^="/admin/pages/"]', limit: 2 }, scope: ADMIN_SCOPE },
  { id: 'admin-results', path: '/admin/results', scope: ADMIN_SCOPE },
  {
    id: 'admin-results-pending', path: '/admin/results', scope: 'body',
    waitFor: '.jd-results-head', viewports: ['phone', 'compactReview'],
    fitViewport: { minWidth: 320, minHeight: 600, panel: '.jd-pending-panel', scrollable: true },
    setup: (page) => page.route('**/api/admin/pending', (route) => route.fulfill({
      json: { items: [{ collection: 'services', id: 'posing-only', title: 'Posing' }] },
    })),
    after: async (page) => {
      await page.getByRole('button', { name: '1 unpublished', exact: true }).click()
      const panel = page.getByRole('dialog', { name: 'Unpublished changes' })
      await panel.getByRole('link', { name: 'Posing', exact: true }).click({ trial: true, timeout: 2000 })
    },
  },
  { id: 'admin-results-editor', path: '/admin/results/1', scope: ADMIN_SCOPE },
  { id: 'admin-services', path: '/admin/services', scope: ADMIN_SCOPE },
  { id: 'admin-services-editor', path: '/admin/services/competition-prep', waitFor: '.jd-editor', scope: ADMIN_SCOPE, fitViewport: { minWidth: 1000, minHeight: 600, panel: '.jd-preview' } },
  {
    id: 'admin-phone-preview-pending', path: '/admin/services/posing-only',
    waitFor: '.jd-pending-button', scope: ADMIN_SCOPE, viewports: ['phone'],
    fitViewport: { minWidth: 320, minHeight: 600, panel: '.jd-preview', avoid: '.jd-mbar' },
    setup: (page) => page.route('**/api/admin/pending', (route) => route.fulfill({
      json: { items: [{ collection: 'faqs', id: '1', title: 'Example unpublished question' }] },
    })),
    after: (page) => page.getByRole('button', { name: 'Preview', exact: true }).click(),
  },
  { id: 'admin-faqs', path: '/admin/faqs', scope: ADMIN_SCOPE },
  { id: 'admin-faqs-editor', path: '/admin/faqs/1', scope: ADMIN_SCOPE },
  { id: 'admin-media', path: '/admin/media', scope: ADMIN_SCOPE },
  { id: 'admin-changelog', path: '/admin/changelog', scope: ADMIN_SCOPE },
  { id: 'admin-settings', discover: { from: '/admin/settings', selector: 'a.jd-settings-link', limit: 8, includeFrom: true }, scope: ADMIN_SCOPE },
  { id: 'admin-404', path: '/admin/this-does-not-exist', scope: ADMIN_SCOPE },
  // Interactive states (clicked into after load).
  {
    id: 'admin-drawer-open', path: '/admin', waitFor: '.jd-dash-grid', scope: 'body', viewports: ['phone'],
    after: (page) => page.getByRole('button', { name: 'Open menu' }).click(),
  },
  {
    id: 'admin-sidebar-collapsed', path: '/admin', waitFor: '.jd-dash-grid', scope: ADMIN_SCOPE, viewports: ['wide', 'xl'],
    after: (page) => page.getByRole('button', { name: 'Collapse menu' }).click(),
  },
  {
    id: 'admin-results-selected', path: '/admin/results', scope: ADMIN_SCOPE, viewports: ['phone', 'tablet', 'wide'],
    after: async (page) => {
      await page.getByRole('button', { name: 'Select', exact: true }).click()
      const cards = page.locator('button.jd-rcard')
      await cards.nth(0).click()
      await cards.nth(1).click()
    },
  },
  {
    id: 'admin-results-phone-actions', path: '/admin/results', scope: 'body',
    waitFor: '.jd-rcard', viewports: ['phone'],
    fitViewport: { minWidth: 320, minHeight: 600, panel: '.jd-tb-sheet', scrollable: true },
    after: async (page) => {
      await page.getByRole('button', { name: 'Select', exact: true }).click()
      await page.locator('button.jd-rcard').first().click()
      const trigger = page.getByRole('button', { name: 'Actions for 1 result', exact: true })
      const sheet = page.getByRole('dialog', { name: 'Actions for 1 result' })
      await trigger.click()
      await sheet.getByRole('button', { name: 'Cancel', exact: true }).click({ timeout: 2000 })
      await sheet.waitFor({ state: 'hidden', timeout: 2000 })
      await trigger.click() // Capture and measure the open state with the selection still active.
    },
  },
  {
    id: 'admin-faqs-reorder', path: '/admin/faqs', scope: ADMIN_SCOPE, viewports: ['phone', 'tablet', 'wide'],
    after: (page) => page.getByRole('button', { name: 'Reorder' }).click(),
  },
  {
    id: 'admin-media-picker', path: '/admin/pages/about', scope: 'body',
    waitFor: '.jd-spot', viewports: ['phone', 'tablet', 'compactReview', 'wide'],
    fitViewport: { minWidth: 320, minHeight: 600, panel: '.jd-picker', scrollable: true },
    setup: (page) => page.route('**/api/admin/media', (route) => route.fulfill({
      json: { items: Array.from({ length: 18 }, (_, index) => ({
        id: `photo-${index}`, kind: 'image', url: '/assets/branding/team-jd-logo.png', alt: `Photo ${index + 1}`,
      })) },
    })),
    after: async (page) => {
      await page.getByRole('button', { name: 'Choose photo', exact: true }).first().click()
      const picker = page.getByRole('dialog', { name: /^Choose a photo/ })
      await picker.getByRole('button', { name: 'Photo 1', exact: true }).click({ timeout: 2000 })
      const confirm = picker.getByRole('button', { name: 'Use this photo', exact: true })
      const reachable = await confirm.evaluate((button) => {
        const bounds = button.getBoundingClientRect()
        const top = document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)
        return !button.disabled && button.contains(top)
      })
      if (!reachable) throw new Error('Photo picker confirmation is out of reach')
    },
  },
]

export const PUBLIC = [
  { id: 'home', path: '/', scope: PUBLIC_SCOPE },
  { id: 'about', path: '/about', scope: PUBLIC_SCOPE },
  { id: 'services', path: '/services', scope: PUBLIC_SCOPE },
  { id: 'service-detail', discover: { from: '/services', selector: 'a[href^="/services/"]', limit: 4 }, scope: PUBLIC_SCOPE },
  { id: 'results', path: '/results', scope: PUBLIC_SCOPE },
  { id: 'contact', path: '/contact', scope: PUBLIC_SCOPE },
  { id: 'privacy', path: '/privacy', scope: PUBLIC_SCOPE },
  { id: 'not-found', path: '/this-does-not-exist', scope: PUBLIC_SCOPE },
  { id: 'static-404', path: '/404.html', scope: 'body' },
  { id: 'static-500', path: '/500.html', scope: 'body' },
  { id: 'static-503', path: '/503.html', scope: 'body' },
  { id: 'static-offline', path: '/offline.html', scope: 'body' },
]

export const VIEWPORTS = {
  phone: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1024, height: 768 },
  review: { width: 1130, height: 955 },
  compactReview: { width: 1025, height: 955 },
  desktop: { width: 1280, height: 800 },
  wide: { width: 1440, height: 900 },
  xl: { width: 1920, height: 1080 },
}

// globals.css :root --space-* and --radius-* in px (1rem = 16px).
export const SPACING_SCALE = [1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 64, 80, 96, 128]
export const RADIUS_SCALE = [2, 4, 6, 8, 12, 16, 24]
