# Vendored web-kit runtime

Copied from `agent-skills/skills/design/web-kit/assets/starter/src/kit/` on 2026-11-26 and adapted for a React host. What changed:
- Every boot function takes a root element and returns a `dispose()`, so a route change tears it down. The starter boots once per page load.
- `acts.js` has no compositions or callouts (`joint.js`) and no stage registry yet: the Home hero is a `data-stage="none"` act driven by `--p`. Add the footage stage back when a page needs it.
- `clock.js` can attach and drop Lenis.
- `tones()` writes `data-tone` on the root, not on `<html>`, so other pages never inherit it.

`gates.js` and `split.js` are copied unchanged. The React-host gap goes into the kit's `known-gaps.md` at Close.
