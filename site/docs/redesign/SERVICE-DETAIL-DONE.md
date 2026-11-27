# Service detail pages: done list (production run, 2026-11-28)

The run follows `SERVICE-DETAIL-BRIEF.md`: the four `/services/<slug>` pages, each the full chapter of one service in four acts, built from the system with no direction round. A first session built the acts; this run restored that work, reviewed every page at 320 to 1920, fixed what it found and ran the gate.

| Act | Tone | It shows | Status |
|---|---|---|---|
| 1 Opening | the service's Services-page tone: ice, dim ice, graphite, darkest | The service name huge on the bottom edge, its CMS tagline, "How it starts". The four rooms named along the top, this one marked. Posing and comp prep: their stage photo edge to edge on the right. Personal training and online coaching: type only. On scroll the next act's tone rises from the floor | built |
| 2 What it's actually like | the service's second tone | "Inside a session." / "Inside a week." / "Inside a posing session." / "Show day, and every week before it." The CMS description, what's included and what to expect. Posing and comp prep: a photo beside the story, then a row of three | built |
| 3 Proof | graphite (darkest on comp prep), pinned | The service's own CMS results, matched on the result's service, featured first, at most five: the photo changes in the frame while the line rises beside it. Each opens its story on Results. Hidden when a service has none (personal training and posing today) | built |
| 4 Questions, then book | alternates with the act before | "Before your first session." and so on: who it's for, how it works (facts, venue, federations), then what it costs, with the price beside the button | built |
| Close | the next room's own tone | A type-only band: "Next on the path" and the next room's name at the opening's scale, in that room's tone, so each page ends where the next one starts. Comp prep hands back to the Services page on ice ("All four services") | built |

Competition prep keeps its Find Your Fit checkpoint, restyled as a type-only darkest room. Its Apply button books the 30-minute prep assessment (the CMS `cta_url`) while the application link is the placeholder, and the act says readiness is assessed first. `utils/bookingLinks.js` is the one place that decides this.

## Wired to the CMS
- **Words:** every line apart from the act headlines comes from the service record (`tagline`, `description`, `includes`, `expectation_*`, `who_its_for`, `facts`, `venue`, `federations`, `pricing`, `cta_*`). Proof lines come from the results collection.
- **Photos:** five spots per service in `server/services/mediaSlots.js` (`services.<slug>.banner`, `.body`, `.gallery-1…3`) plus `.hero`, which only Home's services list reads. Posing and comp prep default to the brief's unused stage photos. Personal training and online coaching have no default, so those pages stay type-led until Jake adds a photo. The stock defaults (`service-*`, `jake-hero`) are gone, and the slot tests cover both lists.

## Fixed in this run
- **Act 2's photo pinned over the row below** on desktop (its sticky area was the whole act). The photo, lead and list now sit in their own block.
- **Proof lines overlapped mid-change.** Home's `.beat` rule outranked the line rule, so the lines faded together and lost their centring. Each line now shows only past half its fade, so they hand over cleanly.
- **Type-only openings:** the tagline and "How it starts" ran into the huge name at every desktop size up to 1440x900. The line now takes the photo's width and the name is capped by the height left.
- **Phone:** act 2's photo collapsed to zero width, and on comp prep the current room sat off-screen in the swipeable path row.
- **The close** was a small link (63px) inside act 4, under display scale. It's now its own type-only band in the next room's tone, with the name at 64 to 200px. On phones the arrow stays with the last word.
- **Phone a11y:** the swipeable photo row on posing and comp prep couldn't take keyboard focus (axe, serious). It's now a labelled, focusable group.
- **Path links** at the top are 47px tall, up from 41, so they meet the tap-target size.
- **Apply note** read "I assess your readiness" beside CMS copy that says "Jake will assess". It now reads "Readiness is assessed first: applying books a 30-minute prep assessment."

## Gate (2026-11-28)
- **Build:** `docs/redesign/tools/build.sh` passes.
- **Client tests:** 255/255.
- **Server tests:** 243/244. The one fail is `deploy.test.js` ("production drops no SSH arguments…"): it copies `node_modules`, which is a symlink in this worktree ("src and dest cannot be the same"). The deploy code is unchanged from the base, and the test passes 8/8 against the main checkout's real `node_modules`.
- **`verify.mjs --full`,** one config per page (`verify.<slug>.config.json`; comp prep's path adds `?cmsPreview` to pass the Find Your Fit checkpoint):
  - **Chromium, after the fixes:** personal training, online coaching and competition preparation pass every check: seo, a11y, overflow at 320 to 1440, weight, console, requests, flick, contrast, reduced motion live and on load, blocked media, and the whole design tier.
  - **Posing** passes everything except `design:registers`. The page is graphite and darkest from top to bottom, with its close in comp prep's darkest. That's the locked tone ladder (posing on graphite, stage lights going down), so it was left alone. If Akhil wants it to pass, the cheapest change is a light booking act on posing.
  - **WebKit** (run before the last fixes): the same results, apart from the known limit from About and Services, where the CSP blocks axe injection and logs a report-only warning.
  - **Warnings, not fails:** touch targets on phones, from Home's shared inline `jd-link` style (28px tall) and the site footer.
- **`navcheck.mjs`:** Home to each of the four pages, and to Services, is instant, opens at the top and shows no loader. Comp prep without a Find Your Fit session lands on its checkpoint, as intended.
- **Room to room** (a one-off script): "Next on the path" from personal training to online coaching, posing and comp prep opens each page at the top, with no loader and no console errors.
- **`photos.mjs --page <service name>`:** no repeats. Posing uses five of its allotted photos (`sezthebezt-…-01, -02, -05`, `gabidollarfit-…-01, -06`) and comp prep five of its own (`ethan-lifts-…-01, -02`, `teamjd-2025-06-28-05, -07`, `teamjd-2025-09-25-02`). Personal training and online coaching use none. Proof photos are the services' own CMS results, which is the allowed exception.
- **Opening collisions:** measured at 1100x800, 1280x720, 1366x768, 1440x900 and 1920x1080 on all four pages. None.

## Captures
In `docs/redesign/explore/service-detail/` (not committed, like the other pages' recordings):
- `full-<slug>-<width>.png`: full pages at 1440 (reduced motion, so pinned acts show as their resting list), 1024, 820, 390 and 320.
- `stepper-<slug>-1440.png`: act 2 and the pinned proof act stepping through its results on desktop (online coaching and comp prep).
- Desktop full pages are stitched from screen-sized shots, because a single full-page shot resizes the window to the page height and breaks the screen-sized acts.
- `recording-<slug>-desktop.mp4` and `-phone.mp4`: the verifier's Chromium recordings, from just before the last phone fix (the arrow wrap).

## Not covered
- **Akhil's review:** the close band is new in this run (the brief's act 4 ended on a small "next" link). It counts as act 4's ending, not a fifth act.
- **Posing `registers`:** see the gate above.
- **Jake:**
  - the real comp prep application form (the CMS link is still `REPLACE-WITH-COMP-PREP-FORM-ID`, so Apply books the 30-minute assessment);
  - photos for personal training and online coaching, which stay type-led until he adds one in the dashboard;
  - results tagged Posing or Personal Training, which would bring back the proof act on those pages (today only Competition Preparation (14) and Online Coaching (10) have results);
  - em dashes in his CMS copy (personal training's expectations and venue, comp prep's description, who it's for and what to expect), left as written because every word comes from his record;
  - posing lists "Federations: All federations welcome" as a fact and then the federation list, both from the CMS, so they read twice.
- **Checkpoint copy:** "Jake reviews every application" on the comp prep checkpoint predates this run. While Apply books an assessment, Jake may want it reworded.
- **Not checked:** real iOS Safari and Android devices (only Playwright's Chromium and WebKit), and the dashboard's live preview of the new spots.
- **Commit:** nothing is committed. All work is uncommitted in worktree `service-detail-pages-2a1ced`, branch `claude/service-detail-pages-2a1ced`.
