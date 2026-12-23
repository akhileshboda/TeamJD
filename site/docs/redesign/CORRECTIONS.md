# Corrections ledger: Team JD site

Record Akhil's accepted and rejected choices with the date, affected screen or state, and the reference or feedback that establishes the decision. Use the relevant entries for the current change and the full ledger at release. Turn measurable feedback into a check at the reported viewport and state. If a correction repeats, repair the check or reference that let it through.

Seeded on 2026-11-28 from every message in the redesign sessions (26–28 Nov). Lines marked **twice** were given twice.

## Public photo placement repair · 23 December 2026

Akhil requested an assessment of every public staging image after spotting repeated About photos, then approved: “go ahead fix it and then put it up again on staging.” The [placement assessment](../../data/ui-audit/runs/2026-12-23-public-image-review/README.md) is the acceptance baseline: remove About’s repeated portrait/celebration and Home’s collage/process repeats; pair Contact’s venue address with its map; keep service outcomes once in their proof context; preserve full comparison text and faces in previews. Retain the restored Home sequence and approved About AI portrait, the existing CMS and chosen replacement slots. No production or CMS record visibility changes are implied. Validate on the running build at desktop, tablet, phone and intermediate widths, then promote through dev → staging. The previously denied Notion append remains excluded.

Direct live recheck confirmed the About stage photo on the live Contact gallery and the posing outcome on live Posing/Results. The Form First interior files were not visibly displayed on the live pages, so the optional Contact photo is omitted; its address/map fill the existing grid. PT defaults use Jake’s gym profile currently shown in the live Contact gallery, contained in full with neutral scene text and no venue claim. The generic service image remains excluded by the existing media check. The three-photo collage has explicit phone and tablet placements so removed photos cannot leave reserved grid cells.

## Home and About openings restored · 23 December 2026

Akhil confirmed the original Home “In your corner” client-photo sequence and About’s smiling Jake portrait in the black Team JD shirt, then explicitly instructed: “bring both back on staging. the About portrait can be an exception to the live-photo-only rule. no production changes.” Restore only these existing opening assets and their framing. Retain the unique Home slot keys and CMS replacements. Keep the backstage photo top-aligned so the athlete’s head stays in frame, and cap About’s portrait by viewport width near the desktop boundary so it stays clear of the copy. Home captions describe the visible scenes without reintroducing unverified achievements or client identities. The About alt text identifies the AI portrait accurately. This approval does not authorize other generated images, production changes, or changes to the two unrelated staging Results still awaiting disposition.

## Approved staging dispositions · 22 December 2026

Akhil explicitly approved these two narrow exceptions at 22:30 AEDT (private approval `Sentinel_f657cf791b3081919f8338db28f3b6b3`, “Approve the two exceptions”): retain About's existing composition despite the generic four-distinct-layout heuristic, and document the existing Safari/WebKit report-only CSP diagnostics. Keep the raw results; this does not weaken CSP, alter verifier criteria, or waive other failures. Same-origin WebKit accessibility checks passed with the original policy. The footer contrast failure was repaired rather than excepted.

Akhil separately approved one isolated synthetic FAQ publish/edit/discard test (`Sentinel_b113cb187f5881918cb51adaab844130`, “Approve isolated test”). It passed on localhost scratch data: Cancel retained the edit, confirmation visibly restored the original field, pending cleared, public output was unchanged by discard, and every pre-existing CMS record including the Posing draft remained identical. The single test FAQ was left off-site. [Exact local proof](../../data/ui-audit/runs/2026-12-22-bounded-closeout/approved-fixture/report.json). The earlier assertion observed the server restoration before the browser form update; the settled UI recheck used the same test record, with no second publish.

Akhil subsequently approved the three existing migrations on staging only, with a server-side backup and verification: `results-copy-2026-11b`, `results-copy-2026-11c` and `services-copy-2026-11`. His instruction is to continue through dev → staging and return the working staging link. Verify the backup and the actual field changes; preserve unrelated CMS records, drafts and placements. This approval does not extend to other data changes.

These dispositions apply to the existing staging closeout only. Production and external messages remain excluded. The previously denied Notion append has not been approved or retried.

## Current photo direction · 18 December 2026

The live [delivery task](https://app.notion.com/p/4285192f0b21810dbec8e0fb1e31ab99) now requires retaining the redesign layout and selecting only photos visibly displayed on Jake's live site, omitting optional slots when needed. This supersedes the November generated-photo allowances below. Those entries remain historical evidence, not shipment approval. The [December repair record](STAGING-READINESS-2026-12-18.md) links direct live-placement mappings, current crops and checks. Reusing a live photo does not establish consent or grant production approval.

For the real-photo replacements, verify the About split headline stays off the rectangular archive photo at 1440 and 1280, and the Services opening keeps faces visible below the navigation at 1440, 820 and 390. These are regression checks from the independent December review; layout acceptance remains separate.

## Brand and colour
- [ ] Salmon is the primary accent (buttons, highlights). Cyan is secondary (11-26)
- [ ] Salmon on dark sections uses the softer `#ee8a7e`. Button pills keep `#fa8072` (11-26)
- [ ] Light sections use the blue-tinted ice `#dbeaf3`, never plain white (11-26)
- [ ] Monochrome photos only in the first and last sections of a page. Every other photo is in colour (11-26)
- [ ] The FAQ, and any section that reads as a plain component, carries brand colour (11-26)
- [ ] **Twice:** the opening screen carries Team JD branding at 1440, 820 and 390 (11-26)
- [ ] Nav is frosted with rounded corners. The Find Your Fit pill is bold with no arrow (11-26)

## Copy and claims
- [ ] Never say most of Jake's clients won't compete or step on stage (11-26)
- [ ] A caption never claims a result the photo doesn't show. Massimo's reads "working hard in the gym" (11-26)
- [ ] No invented facts. Stats, prices and claims come from the CMS, existing copy or Jake (standing)
- [ ] No em dashes, eyebrows, tracked caps or numbered labels (standing)
- [ ] **Three times:** a price shows only at the bottom of a service's own page, beside its booking button. Never on Home, the Services overview, Contact, Find Your Fit or in a heading, so the price never puts a visitor off before they've read about the service (11-26, 11-27, 11-29)
- [ ] Each page has its own lines: no reused Home phrases such as "In your corner" (11-26)
- [ ] "In your corner" never collides with the call line under it (11-26)
- [ ] The Jake headline is "I coach people who want to look and feel different." (11-26)

## Layout and interaction
- [ ] No numbered markers on steps, questions or sections (11-26)
- [ ] Every link reads as clickable at rest: underlined in a sentence, a chevron on a row or a standalone link (11-26)
- [ ] No large empty space. Media in every section is relevant to it (11-26)
- [ ] Carousel buttons sit beneath the strip, right-aligned (11-26)
- [ ] Photos in a results strip open in the lightbox, like the Jake collage (11-26)
- [ ] Service blades: every photo fills its blade, loads before it opens, and opens reliably under a resting cursor. Never template-like (label grid plus bullets) (11-26)
- [ ] **Twice:** the logo loader plays on the first visit only (grow and shrink, slow, fades out). Page changes are instant, with no loader and no scroll jump (11-26, 11-27)

## Photos
- [ ] A crop never cuts the subject. Before-and-afters show whole (Akhil's transformation especially) (11-26)
- [ ] No photo repeats across pages. Result photos may repeat as proof on their own service page (11-27)
- [ ] **Three times (service pages):** no generic stills (empty gyms, gear, meal prep). Service photos show Jake actually coaching clients, at Form First where it's in person. Generated coaching scenes are allowed for these pages (Akhil, 11-29): the clients are anonymous, never captioned as a result, and Jake approves his likeness before anything ships (11-29)
- [ ] Diagrams of the CMS list (rulers, calendars, timelines) are not a page design. The service pages failed as infographics (11-29)
- [ ] AI never depicts clients. AI images of Jake must match his likeness (hairline, beard, age), with cut-out edges clean on light and dark (standing, 11-27)
- [ ] No name or year captions on photos of Jake (11-27)

## Breakpoints
- [ ] **Twice:** tablet (820, both orientations) and phone (390, 320) are each designed for their size. Never a squeezed desktop. Scroll-linked media must make sense on a phone (11-26)
- [ ] The phone opening scrolls the same way as the tablet's (11-26)

## Dashboard viewport checks

- [ ] The dashboard sidebar has one Services entry. Open individual editors from the Services cards. Akhil's browser feedback, 2026-11-30, on Services at 1025 × 955.
- [ ] An open Unpublished changes popup covers the Results toolbar and its draft links receive clicks at 1025 × 955 and phone width. Akhil's browser feedback, 2026-11-30, on Results. The `admin-results-pending` case exercises it in `npm run review:cms`.
- [ ] On phone Results, select a result and open its actions. Tap Cancel at 375 × 812, confirm the sheet closes and one result stays selected, then reopen Actions and confirm the sheet covers the bottom capsule. [Pilot 3](https://app.notion.com/p/4285192f0b21811e9ad2d5c2b474d8c0) owns acceptance. Before proposing any fix, open [the dashboard design sources](../design-system/SOURCES.md#dashboard), [package scripts](../../package.json) and [scenarios](../../tools/ui-audit/scenarios.mjs). If `review:cms`, `admin-results-phone-actions` or the ListToolbar component is missing, stop here. This is a different build. Locate the ticket candidate via [the repo route](../../AGENTS.md#start-here-for-a-page-or-feature). Do not branch from main or reconstruct the feature from these notes.
- [ ] At 1025 × 955, populated Home fits the viewport and its card grid reaches the sidebar edge. The card grid and sidebar are both visible. See the November 30 [browser review follow-up](CMS-DONE.md#browser-review-follow-up) and `admin-home` in `npm run review:cms`.
- [ ] The desktop service editor preview fits below the header. On a phone with unpublished changes, the preview ends above the bottom publish bar. See the November 30 [release polish](CMS-DONE.md#cms-wide-pre-release-polish--30-november-2026) and `admin-services-editor` and `admin-phone-preview-pending` in `npm run review:cms`.

## Page shape
- [ ] **Twice:** service pages are designed, not assembled. Never a big pinned headline beside a column of display-size list headings, and never four pages with one act order. Each page shows what doing that service looks like (11-28, 11-29)
- [ ] **Four times:** the Services dropdown is designed, not a stock pattern: not a list in a box, not a list beside a small preview, not four equal photo cards. Start from real references and take one named move. Now: a stage, the whole panel is the service's photo with its name set large and an index along the foot (11-29)
- [ ] Each page is its own chapter of Home, with its own idea, not a copy of Home's layout (11-26)
- [ ] At most four acts per page, each about the page's subject. About is about Jake and his results (11-27)
- [ ] Services is never a menu of four equal items. It shows what doing each service looks like (11-27)

## Generated photos (added 2026-11-29, after Akhil flagged four in one session)
- [ ] The photo makes physical sense in the crop that ships, not just the full frame: hands do something real, equipment is used the way it is in a gym, the pose is the pose the page names. Check each at its real crop and size before showing (the cable row and the posing side chest failed this)
- [ ] Jake looks like Jake: his broad face, full cheeks, the beard greying at the chin, and a cap or the approved hairline. A tall pompadour or a long, narrow face is a drift. Compare against `jake-stage` and the approved About portrait side by side (the About bench spot failed this)
- [ ] Coaching contact is plausible and professional: a hand near a bar, an elbow or a knee to cue, never a hand on a client's waist
- [ ] Clients are clearly adults
- [ ] Before showing, the one-line test: would a coach who knows Form First believe this was shot there on a normal day?

## Execution, not just intent (2026-11-29)
- [ ] A block of run-in bold titles and grey sentences is not a design. It reads as a template even when the idea (what's included) is right. Give it form: a photo per item, a sequence, or proof beside it
- [ ] Small wayfinding (the service path bar) is designed like a component, in the system's soft pills, not hairlines and grey text
- [ ] A service page carries enough to decide on: what a session is like, what's included, who it's for, what to expect, real proof and the questions people ask, all from the CMS
