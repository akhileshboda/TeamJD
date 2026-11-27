# Services: done list (production run, 2026-11-27)

Akhil locked opening H with Jake as the athlete, then said "build out this page to completion" and asked for the other photo of Jake (`jake-hero`, not the 2019 studio portrait). This run built the page without stopping, per `PAGE-PLAYBOOK.md`.

| Act | Tone | It shows | Status |
|---|---|---|---|
| Opening | dark → light | "From your first session to show day." Jake as an athlete, cut out from `jake-hero` and lit softly on graphite. The Form First photo is small where the path starts, then one sentence naming the four services and Find Your Fit. On scroll, the ice rises from the floor like stage lights coming up, and the nav turns light | built |
| Personal training | ice | Framed machine-floor photo. The CMS supplies the name, $85 per session (joint $75), the expectation line, the facts, who it's for, what you get, and the booking link | built |
| Online coaching | dimmer ice | A client's own check-in photo, with the same CMS content. Priced after a consult | built |
| Posing | graphite | A full-height split: Sarah on stage edge to edge, the act beside her, $120 per session | built |
| Competition preparation | darkest | Show day, full bleed: the Nationals podium behind a dark scrim. Its button goes to the comp prep page and its application gate, never a booking link (`utils/bookingLinks.js`). It ends with "Not sure which is you?" and Find Your Fit | built |

## Wired to the CMS
- **Words:** every word on a service act comes from the `services` collection.
- **Photos:** each act's photo, and the opening's small gym photo, is a dashboard spot: `services-page.start` and `services-page.act-1` to `-4`. The dashboard links them to the Services page (`admin/links.js`).
- **Jake's cut-out** is a bundled asset (`assets/services/jake-athlete.webp`), like About's portrait.

## Gate
- **Tests:** client 281/281, server 243/243. Two security-header tests flaked once in a full run and passed on the rerun.
- **`verify.mjs --full`** (`verify.services.config.json`):
  - **Chromium:** every check passes: seo, a11y, overflow at 320–1440, weight, console, requests, reduced motion live and on load, blocked media, and the whole design tier (type scale, section variety, registers).
  - **WebKit:** the same, apart from the known limit that the CSP blocks axe injection and logs a report-only warning.
- **`navcheck.mjs`:** Home to Services is instant and opens at the top, with no loader.
- **`photos.mjs --page Services`,** three repeats, flagged:
  - `jake-hero` is also the default hero on the Online Coaching and Personal Training pages (Akhil's pick).
  - The machine-floor photo is also on the Personal Training page.
  - The small opening photo, `strength-space`, is also in Home's steps.
- **Recording:** `explore/services-direction/services-motion.mp4`.

## Not covered
- **Tablet and phone:** a stacked fallback, not designed yet (breakpoint pass).
- **The service detail pages** (`/services/<slug>`) are unchanged, and still default to stock photos.
- **Questions for Jake** (SERVICES-BRIEF.md):
  - the real comp prep application link (the CMS one is a placeholder);
  - "from" prices for online coaching and comp prep;
  - photos of real sessions.
- **The em dash** in the personal training text is Jake's CMS copy, left as written.
- **`jake-hero`** is 306×861 after the cut-out, shown at about 1:1, so it's soft on retina screens.
