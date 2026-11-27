# Results: done list (run to done, 2026-11-28)

Built from the system (`PAGE-PLAYBOOK.md`, site-wide rules) to `RESULTS-BRIEF.md`. The first session froze on a preview approval. This run restored its saved work, finished the page and gated it headlessly on the sandbox (:3152). Nothing is committed: it's left for Akhil's review.

| Act | Tone | It shows | Source | Status |
|---|---|---|---|---|
| Opening | ice | "Every result here is real." It counts results, everyday changes and on stage from the CMS. The last two scroll to their chapter. Then one pill per service that has results, and a small framed photo of Gabi backstage | `results` (counts, filter) and `services` (pill names, in their order); photo spot `results-page.opening` | built |
| Chapter one, everyday | ice | "The everyday." Every everyday and transformation result, in rows of equal height. Each photo keeps its own shape, so a before-and-after is never cropped | `results` (audience everyday or transformation) | built |
| Chapter two, the stage | ice → graphite | A pinned act. "Then the lights go down." sits on chapter one's ice, which sinks into the floor. That leaves Rachel under one light, then "Some of them end up on stage." with Jake's interview line, followed by every competitor result on graphite. Tablets and phones get it unpinned | `results` (audience competitor); photo spot `results-page.stage`; Jake's line from `SITE-DIRECTION.md` | built |
| Close | darkest | "What will yours look like?" Free 15-minute call, Find Your Fit, then See the services | copy in code | built |

**Story view.** Tapping any result opens the existing `ResultsViewer`, restyled to the system:
- graphite and pill buttons;
- no eyebrow and no tracked caps;
- the count only in the header.

It steps through results in page order (everyday, then the stage), and focus returns to the tile on close.

**Filter.** `?service=<id>` narrows both chapters. A chapter left empty hides, and so does the stage act.

**Old links still work:**
- `?view=` opens a story.
- `?category=` maps to its service.
- `?q=`, `?audience=` and `?sort=` still narrow the list, with a "Show every result" reset.
- `?page=` is ignored.

## Wired to the CMS
- Public results now carry `serviceId` (`cmsCollections.js`), with the store test updated.
- Two photo spots are in `mediaSlots.js` with the slot test updated: `results-page.opening` and `results-page.stage`. The dashboard links them to `/admin/pages/results` (`admin/links.js`).
- The Results route also loads `services`, for the pill names.

## Fixes made in this run
- **Spacing:** Home's reset (`.jd-home p, figure { margin: 0 }`) was overriding Results' margins, so the lede sat on the title. Scoped those rules under `.jd-results`. This also fixed the chapter ledes on tablet and phone, and the tablet landscape stage photo, which sat left under the words.
- **The empty screen before the stage:** before, it was a full screen of empty ice. It now carries "Then the lights go down.", which sinks and fades with the light.
- **Accessibility:** 19 tiles failed axe `label-content-name-mismatch`. Tiles are now named by their visible words plus a hidden ". Open the story".
- **Story view:** the badge and "Hide Story" were in tracked caps. They're now in sentence case.
- **Tap targets:** the count links and the close's text link now have a 44px tap area.
- **Tests:** `Results.test.jsx` was rewritten for the new page, in 10 tests: counts, chapters, the filter, a filter emptying a chapter, the story and focus return, page order, old links, `?view=`, and the dashboard preview.

## Gate
| Check | Result |
|---|---|
| `build.sh` | builds |
| Client `npx vitest run` | 285/285 |
| Server `npm test` | 242/243. The one fail is `deploy.test.js`, which can't copy this worktree's symlinked `node_modules` ("src and dest cannot be the same"). The same file passes 8/8 in the main checkout. Not related to the page |
| `verify.mjs --full`, Chromium (`verify.results.config.json`) | 37 pass, 0 fail. Two warnings: touch targets measured by box size on phone and narrow (nav logo site-wide; the count links' and close link's real tap areas are 44px through an overlay). Copy gate clean |
| `verify.mjs --full`, WebKit | Same known limit as About and Services: the report-only CSP blocks axe injection and logs console warnings. Nothing page-specific |
| `navcheck.mjs /results` | Home (scrolled) → /results in 0ms, at the top, no loader |
| `photos.mjs --page Results` | Both chapter openers are unused elsewhere: `gabidollar-2026-10-16-06` and `rachelaccadia-2025-12-20-05`, both on the brief's list. Every other photo is a CMS result photo, which the results exception allows (Home's strip and service pages show them too) |
| Breakpoints | Full-page captures at 1440, 1024, 820, 390 and 320: no horizontal overflow, no broken images |

## Captures (gitignored, `docs/redesign/explore/results/`)
- **Full page:** `results-full-1440.png`, `-1024`, `-820`, `-390` and `-320`.
- **The stage act:** `results-stage-cue-1440.png` (the cue on the ice) and `results-stage-1440.png` (lights down).
- **Story view:** `results-story-1440.png` and `results-story-390.png`.
- **Recordings** (from the verifier): `results-desktop.mp4` and `results-phone.mp4`.

## Not checked
- No real-device or Safari pass by hand. WebKit was covered only by the verifier, whose a11y check can't run there.
- The verifier recordings are automated scrolls, not a hand-made walkthrough of the light going down.
- 120-result libraries render every tile at once (lazy-loaded photos). That's fine at today's 24, but not measured at scale.

## For Akhil or Jake
- **Copy to confirm:**
  - The opening line, "No stock photos and no models. Every one is a Team JD client". It's true of the CMS today, where every result is a client result.
  - The everyday lede, "Stronger lifts and lighter scales, from people training for their own lives."
  - The stage cue, "Then the lights go down."
- **Jake's line** on the stage ("I've actually had success with people who never thought they'd compete.") is from his interview in `SITE-DIRECTION.md`. Confirm he's happy to have it quoted on the page.
- **Chapter photos:** Gabi backstage (opening) and Rachel on stage (the stage act). Jake can swap either from the dashboard.
- **Site-wide, not this page:** the footer still has an em dash ("Jake Dedert — Team JD") and the "Elite fitness coaching" line.
- **Sandbox note:** the worktree sandbox needs `data/asset-manifest.json` copied in, or built-in photos such as `client-posing-1` (Akhil's ANB result) show as broken.
