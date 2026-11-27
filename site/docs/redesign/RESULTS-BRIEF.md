# RESULTS PAGE: brief (locked by Akhil, 2026-11-28)

`/results`, built from the system (`PAGE-PLAYBOOK.md`, site-wide rules), reviewed once when finished. From `SITE-DIRECTION.md`: proof with many faces, everyday first, then the stage.

## Shape
1. **Opening:** in the light. The whole library is the proof, so the opening says so with real numbers counted from the CMS (for example, how many results). No invented stats.
2. **Chapter one, everyday:** everyday and transformation results from the CMS, in the light.
3. **Chapter two, the stage:** the lights go down, as on Services. Competitor results, on graphite.
4. **Close:** Find Your Fit.

## Decisions
- **Every result comes from the CMS** (`results`), with a filter by service (`serviceId`). An empty filter hides.
- **Tapping a result opens its story:** photos, what changed, how long, the service and any quote. Use the existing `ResultsViewer`, restyled to the system, with focus returned on close.
- **Photos:**
  - Result photos are allowed (that's this page's job).
  - For chapter openers, use only these unused ones: `instagram-client-rachelaccadia-2025-12-20-03`, `-05`, `-07`, `-08`, `-09`, `-11`, `instagram-client-gabidollar-2026-10-16-02` to `-06`, `instagram-client-sezthebezt-2026-10-16-01`, `-04`.
  - No photo from Home, About, Services or another page's list.
- **Keep the existing results deep links** (`/results?…`, if any), so shared links still work.

## Gate
- Tests, then `verify.results.config.json`, `navcheck.mjs` and `photos.mjs --page Results`.
- Breakpoints 320 to 1440.
- A changelog entry, `RESULTS-DONE.md`, a recording, and a commit on the session's branch.
