# SERVICE DETAIL PAGES: brief (locked by Akhil, 2026-11-28)

Four pages, `/services/<slug>`, from the CMS `services` collection: personal training, online coaching, posing and competition preparation. They replace `ServiceDetailPage.jsx`'s current design. Build them from the system (`PAGE-PLAYBOOK.md`, site-wide rules) and review once when finished.

## What each page is
The full chapter of one service, in four acts:
1. **Opening:** in that service's tone from the Services page (personal training on ice, online coaching on dim ice, posing on graphite, comp prep on the darkest). The service name is huge at the edge, with its real photo, or type-only where none is free. Together the four read as rooms on one path.
2. **What it's actually like:** a session, a week, a posing session, or show day. Use the CMS `description`, `expectations` and `includes` (no new claims).
3. **Proof:** that service's own clients from the CMS results (filter by `serviceId`). Hide the act if a service has none.
4. **Questions answered, then book or apply,** with the price last, beside the button (the CMS `pricing`, `who_its_for`, `facts`).

## Decisions
- **Comp prep's button:** until Jake sends the real form, Apply books the 30-minute prep assessment (the CMS `cta_url`, Calendly), and the copy says readiness is assessed first. The application link in the CMS is a placeholder (`REPLACE-WITH-COMP-PREP-FORM-ID`). Keep `utils/bookingLinks.js` as the single place this is decided.
- **Photos:**
  - Only these unused ones, besides each service's own CMS result photos:
    - **Comp prep:** `instagram-client-teamjd-2025-06-28-05`, `-06-28-07`, `-2025-09-25-02`, `-09-25-03`, `instagram-client-ethan-lifts-2026-10-04-01`, `-02`.
    - **Posing:** `instagram-client-sezthebezt-2026-10-08-01`, `-02`, `-03`, `-05`, `instagram-client-gabidollarfit-2026-10-07-01`, `-04`, `-06`, `-08`, `instagram-client-its-bmitch-2026-10-19-01`, `-07`.
    - **Personal training and online coaching:** type-led. Every real photo of Form First and Jake is already used.
  - Drop the stock defaults (`service-*`, `jake-hero`) from the `services.<slug>.*` photo spots, and update the slot tests.
- **CMS:** every word comes from the service record, and photos are photo spots. Headlines in code are allowed, as on Home.

## Gate
- **Tests:** client and server.
- **Verifier:** `verify.<slug>.config.json` for each page, run from `~/.cache/web-kit-tools`.
- **Checks:** `navcheck.mjs`, and `photos.mjs` for each page.
- **Breakpoints:** 320 to 1440.
- **Hand-off:** a changelog entry, `SERVICE-DETAIL-DONE.md`, recordings, and a commit on the session's branch.
