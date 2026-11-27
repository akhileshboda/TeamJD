// How the dashboard groups the site's photo spots into pages. Everything comes
// from each spot's `page` and `pagePath` (server/services/mediaSlots.js), so a
// new page's spots appear here as soon as the registry lists them.

// The site's nav order. Service detail pages sit right after Services, in the
// order the registry lists them; a path the nav doesn't know goes last.
const NAV_ORDER = ['/', '/about', '/services', '/services/', '/results', '/contact']

function navRank(path) {
  const exact = NAV_ORDER.indexOf(path)
  if (exact !== -1) return exact
  if (path.startsWith('/services/')) return NAV_ORDER.indexOf('/services/')
  return NAV_ORDER.length
}

export function pageKeyOf(slot) {
  return slot.pagePath === '/' ? 'home' : slot.pagePath.split('/').pop()
}

// Pages in nav order, each with its spots in the registry's (scroll) order.
export function groupByPage(slots) {
  const pages = []
  for (const slot of slots) {
    const key = pageKeyOf(slot)
    let page = pages.find((item) => item.key === key)
    if (!page) {
      page = { key, name: slot.page, path: slot.pagePath, slots: [], firstSeen: pages.length }
      pages.push(page)
    }
    page.slots.push(slot)
  }
  return pages.sort((a, b) => navRank(a.path) - navRank(b.path) || a.firstSeen - b.firstSeen)
}

// A spot still showing the site's built-in photo, with nothing of Jake's chosen
// for it yet, is waiting for his own photo.
export const isWaiting = (slot) => !slot.liveAsset && !slot.record?.draft?.assetId

export function spotLink(page, slot) {
  return `/admin/pages/${page.key}${slot ? `#${encodeURIComponent(slot.id)}` : ''}`
}
