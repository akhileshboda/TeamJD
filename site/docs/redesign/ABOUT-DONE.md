# About: done list (production run, 2026-11-27)

The run follows ABOUT-BRIEF.md §5c: four acts on Jake and the results he brings, no photos shared with Home, everything Jake might change wired to the CMS.

| Act | Tone | It must show | Status |
|---|---|---|---|
| 1 The split | dark → light | "I competed natural." / "I coach the same way." The dark half slides away and Jake steps into the light | built |
| 2 Jake | light | His words and principles, one real photo of him not used on Home (`about.jake-1`) | built |
| 3 What my clients take home | dark, pinned | Five CMS results, one at a time, each with a fresh photo (`about.result-1…5`) | built |
| 4 The close | light | "Your goals become my goals." and Find Your Fit; the shared footer follows | built |

## Bar lines
- One h1. Every heading is display type, with no eyebrows, numbers, em dashes or invented claims.
- Four skeletons, alternating tones. No text overlap, and the nav tone matches the section under it.
- Real photos only, apart from Jake's AI portrait (waiting on his approval). No photo repeats Home.
- Reduced motion shows the resting frames, and act 3 becomes a list. No overflow.

## Gate (2026-11-27)
- Client tests 281/281, server tests 243/243.
- `verify.mjs --full` (about config):
  - **Passes:** flick, contrast, reduced-live, blocked-media, the design tier, overflow, weight and seo. a11y passes in Chromium.
  - **WebKit:** a11y can't run there because the CSP blocks axe injection. That's a limit of the verifier.
  - **Sandbox only:** `/api/assets/logo` returns 500, from the shared nav and footer (no Dropbox in the sandbox).
- **Motion:** `explore/about-direction/about-motion.mp4`.

## Not covered
- **Tablet and phone design:** acts 1 and 3 fall back to stacked layouts (breakpoint-pass skill).
- **Jake's approval:** the AI portrait, the "natural" claim and the pro card.
- **Unused CSS:** old `.about-*` rules in `globals.css`.
