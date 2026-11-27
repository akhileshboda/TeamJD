# Dashboard redesign: done list (2026-11-28)

Spec: `CMS-BRIEF.md`. Route: app-kit in repo mode, Lane B (plain CSS tokens in `client/src/admin/admin.css`, no new libraries, CSP unchanged).

Akhil picked **direction C, "The path"** from three shown on Home and the About page spots (`explore/cms-shots/directions.png`). A and B and the review switch are deleted. Everything is uncommitted in the `cms-redesign-a9b404` worktree.

## What changed

| Area | Change |
|---|---|
| Look, every screen | The site's tone ladder as wayfinding: a graphite `#20262a` rail, a dim-ice `#b8cbd6` band behind each page heading (shared with the top bar), ice `#dbeaf3` work surfaces with lighter ice cards. Funnel Display for page titles, key numbers and the "Team JD." wordmark (salmon full stop); Manrope for everything else. Salmon pills for every action, cyan on hover; deep cyan `#08717e` only for "live". Status is a dot plus a word, never a tinted tile. The site's corner marks frame every photo on Pages. Colours are tokens in one block at the top of `admin.css`. The only local values are the band's darker text steps (for contrast), the photo badge and the Google search preview. |
| Home | **Needs you** comes first (`components/NeedsYou.jsx`): the count at display size, then one hairline list per kind, one row per item, one action each. Akhil's requests (Approve, or Add a note, answered in place); saved but unpublished drafts (Review opens the item); pages whose spots still show the site's built-in photo, with the count per page (Add photos opens the page at its first waiting spot and scrolls the preview to it). Designed empty state: "Nothing waiting on you." with the date of the last change. Loading and error states. The visit stats follow, unchanged in substance. |
| Pages | One row per real page in the site's menu order (`pagesModel.js`), derived from each spot's `page` and `pagePath`, so new pages' spots appear when their branches merge. Each row shows spots and how many still show the built-in photo. Each spot says "The site's built-in photo" until Jake chooses one. Links with `#spotId` scroll to the spot, focus it and move the preview there. `mediaSlots.js` was only read. |
| Requests (new, small) | A `requests` list in the CMS store with four routes (`GET/POST /api/admin/requests`, `POST …/:id/answer`, `DELETE …/:id`) and a server test. Akhil adds and removes them in Settings, Requests for Jake, and sees Jake's answers there. |
| Sign-in | Dim-ice room, ice card, the logo on a graphite head; display-face title. |
| Review states | `?state=empty|loading|error` on a localhost copy forces every screen's data into that state (`api.js`), for checks and screenshots. Ignored on any other host. |
| Changelog | Four `Dashboard:` entries dated 2026-11-28. |

## Gate

Sheets of every screen (gitignored, kept locally): `explore/cms-shots/screens-1440x900.png`, `screens-1280x800.png`, `screens-820x1180.png`, `screens-390x844.png`, the states in `states-1440x900.png`, and the direction pick in `directions.png`. Each was read by eye.

| Check | Result |
|---|---|
| `app-check.mjs --axe` (`cms-app-check.config.json`) | 13 routes plus their `?state=` variants (empty, loading and error where the screen has them) at 1440, 1280, 820 and 390: 144 loads, run once in full. Routes touched by later fixes (Results, FAQs, Services, Settings) were rerun: 64 loads. **Passes:** console, overflow, copy tells, type sizes, body size, weights, radius, gradients, icon circles, stat row, shadows, accent, numbers, round numbers and axe, on every load. **Fails, kept, with reasons:** (1) `rows` on Results and FAQs at 1280×800 (6 rows above the fold; the quality bar's 8-row test is at 1440×900, which passes at 8) and at 390 (3 or 4 rows: on phones the Live switch drops to a second line, 88px rows, by the earlier phone design). (2) `placeholders` on the Change log: a 2026 entry says "the 114 placeholder example results", which is a true description, not leftover text. Warn: Services has 4 rows ("fixture too small?"), which is the real count. |
| Fixed by the gate | Contrast on the dim-ice band (secondary text, salmon and cyan now step darker there; were 3.4 to 4.2:1). Skeleton placeholder text showing through ("00 Mon 0000"). Loading lists inside `role="status"` (axe `listitem`). Type scale cut from 7 sizes to 12/13/14/24/32 plus the two signature numbers. Price column tabular and right-aligned. List rows 72px to 61px so 8 show at 1440×900. Pages got a designed empty, loading and error state; list and Settings errors got Try again; Settings keeps its heading while loading or failing. |
| Console 404s | First run: built-in photos looked up by key 404ed in the sandbox (no generated asset cache). Copied the local cache in (`public/assets/generated`, `data/asset-manifest.json`, both gitignored); none since. |
| Keyboard pass, job 1 | Playwright, keyboard only, at 1440: open `/admin`, Tab 15 times to the first request's Approve (the skip link shortens this), Enter: toast "Approved. Akhil can see your answer.", the count drops, and focus moves to the next request's Approve. Tab 4 to a draft's Review, Enter opens the FAQ, Tab 4 to Publish changes, Enter: "Changes published. They are live now." The top bar's count drops by one. |
| `cd site/client && npx vitest run` | 37 files, 285 tests pass. New: `needsYou.test.jsx` (groups, Approve in place, done state, page order). Changed on purpose: `settings.test.jsx`, which pins the Settings menu and now includes Requests for Jake. |
| `cd site && npm test` | 244 of 244 pass. The first run failed `deploy.test.js` only because this worktree's `node_modules` was a symlink to the main checkout (the test copies it onto itself). After `npm ci` it passes. New: the requests route test in `admin.test.js`. |

## Quality bar (app-kit `quality-bar.md`)

| # | Line | Score |
|---|---|---|
| 1 | Serves a named job | Yes. Home's first thing is "Needs you" (job 1) with one action per row; Pages leads to spots beside the live page (job 2); editors keep Publish as the one salmon pill. |
| 2 | Holds the real count | Yes for what the sandbox has: 29 results, 4 services, 8 FAQs, 70 media items, 64 spots across 8 pages. Long titles truncate in rows. Jake's real store (about 60 results, 20 FAQs, a few hundred media items) is not loaded here. |
| 3 | Density matches the brief | Yes at 1440×900 (8 rows of Results and FAQs). 1280×800 shows 6 and phones 3 or 4, see the gate. |
| 4 | The system holds | Yes. Five UI sizes plus the signature numbers, three weights (400, 600, 700), radius 6px for cards and pills for actions, one accent hue (salmon), tabular right-aligned numbers. |
| 5 | Hierarchy has a focal point | Yes. The "Needs you" count at 96px, then the list; titles in the display face on the band. |
| 6 | The chrome recedes | Partly. The graphite rail is darker than the content on purpose (it is the direction's first step on the ladder), but it carries only icons and labels, and the active page is a quiet ice block with a salmon mark. |
| 7 | Five states per list | Populated, empty, loading and error, designed and checked on every list and on Home. Sparse was not checked separately. |
| 8 | Works from the keyboard | Focus is visible (salmon, darker on the band), and job 1 works by keyboard. **Not met:** no ⌘K palette, and only Home's period lives in the URL (list filters do not). Outside this brief. |
| 9 | Sits beside its references | Not scored: this repo has no REFS.md, and the brief skipped the reference step (direction locked by interview). |
| 10 | Runs clean | Yes, apart from the two `app-check` fails listed under Gate. |
| 11 | Has a brand | Yes. Home's Funnel Display, the tone ladder, salmon pills and the site's corner marks; with the logo covered it reads as Team JD, not a template. |
| 12 | Substantiated | Partly. Decisions trace to CMS-BRIEF.md (jobs, Needs you, Pages by registry) and the site's DESIGN.md, not to an app-kit DESIGN-INTENT.md with evidence IDs, which this run did not write. |

## Not covered

- Real phones (only 390×844 Chromium emulation), the production R2 and Dropbox paths, and Jake's own use.
- The sandbox needed the main checkout's generated asset cache and `R2_PUBLIC_BASE_URL` to show built-in photos. Production has both.
- A ⌘K command palette, and filters in the URL on every list, are outside this brief (reskin and reorganise only).
- **Wiring after the page branches merge:** the service detail, Results and Contact sessions are changing `mediaSlots.js`. Pages picks up their spots on its own, but check the new rows' order and the "built-in" counts once they land.

## Needs Akhil or Jake

- **Akhil:** add the real requests in Settings, Requests for Jake (the sandbox ones are test wording from the brief's examples: the AI portrait on About, the "natural" claim, prices to confirm, the competition prep form).
- **Akhil:** the "Needs you" count includes every spot still on its built-in photo (58 of 64 in the sandbox). If that number feels heavy for Jake, the photo group could count pages instead of spots.
- **Jake:** a first real session on his phone.
