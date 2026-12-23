// Fills the screen with the site's dark ground while a page's code arrives (pages are preloaded, so this
// is rarely seen). No visible loader: the first-visit logo loader is the only one (CORRECTIONS.md).
export default function RouteLoading() {
  return (
    <div className="route-loading" role="status">
      <span className="route-loading-text">Loading page&hellip;</span>
    </div>
  )
}
