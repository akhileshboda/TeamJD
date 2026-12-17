# Corrections ledger: Team JD site

Every correction Akhil has given, written as a check that passes or fails. Read this at the start of every page, breakpoint and session. Score it before showing anything (fresh-eyes check, agent-skills `START.md` §3). Add a line the moment a new correction lands. If a correction ever needs giving twice, the run failed.

Seeded on 2026-11-28 from every message in the redesign sessions (26–28 Nov). Lines marked **twice** were given twice.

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
- [ ] **Twice:** no prices on Home or in a heading. A price sits only in the last act, beside its booking button (11-26, 11-27)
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
- [ ] AI never depicts clients. AI images of Jake must match his likeness (hairline, beard, age), with cut-out edges clean on light and dark (standing, 11-27)
- [ ] No name or year captions on photos of Jake (11-27)

## Breakpoints
- [ ] **Twice:** tablet (820, both orientations) and phone (390, 320) are each designed for their size. Never a squeezed desktop. Scroll-linked media must make sense on a phone (11-26)
- [ ] The phone opening scrolls the same way as the tablet's (11-26)

- [ ] On phone Results, select a result and open its actions. Tap Cancel at 375 × 812, confirm the sheet closes and one result stays selected, then reopen Actions and confirm the sheet covers the bottom capsule. [Pilot 3](https://app.notion.com/p/4285192f0b21811e9ad2d5c2b474d8c0) owns acceptance. Before proposing any fix, open [the dashboard design sources](../design-system/SOURCES.md#dashboard), [package scripts](../../package.json) and [scenarios](../../tools/ui-audit/scenarios.mjs). If `review:cms`, `admin-results-phone-actions` or the ListToolbar component is missing, stop here. This is a different build. Locate the ticket candidate via [the repo route](../../AGENTS.md#start-here-for-a-page-or-feature). Do not branch from main or reconstruct the feature from these notes.

## Page shape
- [ ] Each page is its own chapter of Home, with its own idea, not a copy of Home's layout (11-26)
- [ ] At most four acts per page, each about the page's subject. About is about Jake and his results (11-27)
- [ ] Services is never a menu of four equal items. It shows what doing each service looks like (11-27)
