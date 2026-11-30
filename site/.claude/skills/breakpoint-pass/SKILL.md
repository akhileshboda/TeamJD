---
name: breakpoint-pass
description: Give a Team JD site page its own intentional tablet (761–1024px) and phone (≤760px) interfaces once its desktop is approved. Use when asked to do tablet or mobile for a page, "apply the Home workflow to <page>", or to polish a page's breakpoints. Built from the Home redesign (2026-11-26).
---

# Breakpoint pass

Desktop is designed first and approved. Then each smaller breakpoint gets its **own** interface,
not the desktop squeezed down or the phone stretched up. Tablet first, then phone, with a review
stop after each. Desktop must not change unless the owner asks.

## Read first
- `site/docs/design-system/DESIGN.md` and `site/.claude/skills/teamjd-brand/SKILL.md` (canon: type,
  colour roles, the anti-list). `site/docs/redesign/BRIEF.md` for Home's decisions.
- `~/Github/agent-skills/FRONTEND.md` and web-kit `references/craft/quality-bar.md` (AI-tell list).
- Records of how this was learned: the Notion page "Workflow notes: giving Home its own tablet and
  phone design" (https://app.notion.com/p/4245192f0b2181c196d7f6892ecc74b8) and the agent-skills
  example `~/Github/agent-skills-legacy/skills/design/web-kit/references/examples/teamjd-home.md` (with screenshots).
- Home as the worked example: `client/src/styles/home-tablet.css`, `home-phone.css`,
  `components/home/*`, `hooks/useTablet.js`, `hooks/usePhone.js`.

## Files and structure
- One stylesheet per breakpoint, loaded after the page's base CSS: `<page>-tablet.css` (every rule
  inside `@media (min-width: 761px) and (max-width: 1024px)`, with portrait and landscape branches)
  and `<page>-phone.css` (inside `@media (max-width: 760px)`).
- Markup that only one breakpoint needs: render it with `useTablet()` / `usePhone()`, never change
  desktop markup.
- Exploring a direction: put variants behind a temporary switch (`data-<x>` on the page root from a
  `?<x>=` URL param, rules in a temp CSS file). Remove the switch and the file once one is chosen.

## The loop (per breakpoint)
1. **Walk it yourself**: `docs/redesign/tools/walk.mjs` at each size, `sheet.py` to make review
   sheets, and look at every screen. List what is broken, cramped, empty or off-brand.
2. **Opening screen first.** Build 2–3 directions behind a switch, capture them side by side at
   portrait and landscape (and mid-scroll for scroll-linked sections), send the sheets, recommend
   one, and wait for the pick. Then propose the rest of the page section by section in one short
   plan (what, why, order, calls made), build in passes, stop for review after each pass.
3. **Act on point feedback immediately**, one change at a time, re-capture the exact screen, and
   say what changed and what was checked.
4. **Verify**: `recheck.mjs`-style sweep (no sideways overflow, no visible text overlaps, the first
   screen fits with the CTA in view), `targets.mjs` shots of every changed section at 768x1024 and
   1024x768 (tablet) or 320x640, 390x844, 430x932 and 390x664 (phone), then `cd client && npx vitest
   run`. Build with `docs/redesign/tools/build.sh` (sandbox at http://localhost:3110 serves `dist`).
5. Changelog entry in plain words (`server/content/changelog.json`, one line per entry, keep the
   file's one-entry-per-line format). Never commit, push or deploy without the owner's yes.

## Rules the owner set on Home (apply everywhere)
- **Brand on the first screen**: the Team JD lockup must be on the opening screen at every size.
- **Opening screen**: Overlay. The photo fills the screen under the nav with a dark fade; lockup,
  headline, copy and CTA on the fade; who is in the photo as a small caption on the lockup's row,
  flush right, one line on tablet (up to two on phones). Scroll behaviour is the same at every size.
- **Phones get less text**: shorten long intros for phones (same facts, half the words).
- **No AI tells**: no tracked all-caps, no eyebrow labels above headings, no leading dashes before
  labels, no em dashes, no numbered "01" markers, no generic captions. Notes are plain Manrope.
- **Colour roles**: cyan for word highlights and hover; salmon for CTAs and objects (one filled pill
  per screen). Brand colour comes from highlighting a word, not from decorating type.
- **Uniform grids**: cards in a grid share one rhythm (hairline, name + chevron on one line, photo,
  one line of copy, note, one sideways-scrolling row of tags that fades at the edge). No captions
  over photos, no repeated "See …" links when the whole card is tappable.
- **Nothing jumps**: tabbed content (FAQ answers) keeps one height; columns that sit side by side
  line up top and bottom.
- **Scroll-linked images must explain themselves**: an image that changes with scroll sits with the
  thing it illustrates (each step carries its own photo); no swaps happening off-screen.
- **Short answers**: FAQ-style copy on landing pages is one or two sentences; full text stays in
  the CMS.
- **Spacing**: one even gap between the closing blocks (headline, line, faint mark, footer).
- **Ask before swapping direction**: show options with screenshots; the owner picks.
- **Each page has its own personality** (About, 2026-11-26): share the system (tokens, type, frame,
  CTA, rules) but never reuse Home's signature (the "In your [frame] corner" flanking words, the
  room opening) or its line "In your corner." on another page. Home stays distinct.
- **Still before motion** (About, 2026-11-26): for a page's opening act, show still options of the
  resting frame first and get a pick; design the scroll motion only after. Building the motion first
  hid weak photo choices until the end, and the owner rejected the act.
- **The page's subject leads the frame**: About is about Jake, so Jake is the photo and the voice on
  the first screen; clients support him. An idea about clients does not make them the subject.

## Not checked by this workflow
Real iOS Safari and real devices (toolbar collapse, momentum scrolling through pinned acts). Say so
in every report.
