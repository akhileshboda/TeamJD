# CMS brief: the dashboard redesign (locked 2026-11-28)

This is the original brief. The [current CMS spec](CMS-SPEC.md) sets the active design and workflow. Use the gate below for release coverage, following the current spec where it updates an earlier design or stopping point.

Jake's dashboard (`/admin`) works: Home stats, Pages, Results, Services & prices, FAQs, Media library, Change log, Settings. It predates the redesign. It still wears the old dark-teal look, and its Pages section was organised around the old site. This run reskins it in the new site's system and reorganises it around the new pages. Features, data and the server stay as they are.

Route: **app-kit** (`~/Github/agent-skills/START.md` → `skills/design/app-kit/SKILL.md`), in repo mode. The repo's stack beats the kit's defaults, so this is **Lane B**: plain CSS tokens scoped under `.jd-admin` in `client/src/admin/admin.css`. No Tailwind, no shadcn, no new UI library, and the CSP is unchanged.

## Locked by Akhil

| Question | Answer |
|---|---|
| Scope | **Reskin and reorganise.** Same features and data. A new look from the site's system, and Pages reorganised around the new pages and their photo spots, with previews of the real new pages |
| Direction | **Three directions, shown once.** Akhil picks one, then the run goes to done without another stop |
| Home screen | **What the site needs from Jake comes first**, then visit stats below |
| Timing | **Start now, merge last.** Touch dashboard files only. Wiring the new page spots finishes after the page branches merge |

Already decided earlier, so don't re-ask (memory `jake-cms-decisions`, plus feedback round 1):
- Jake and Akhil have the same access, and use it on phone and laptop equally.
- Type is compact, with progressive disclosure (collapsible sections).
- Editing has a big real-time preview that follows the edit, with a phone and desktop toggle.
- Draft, then Publish, per item. Crop and reposition work at any ratio. Testimonials live inside Results.
- Plain wording: no "server" talk. "Show on site" is clear on hidden items.
- Page headlines and paragraphs are not editable. Services, prices, FAQs, results and photos are.

## The user and the jobs

- **Jake.** He opens it rarely, in short sessions, mostly on his phone. He holds about 60 results, 4 services, around 20 FAQs, about 40 photo spots and a few hundred media items.
- **Akhil** uses it on a laptop to set things up for Jake.

Jobs:
1. When I open the dashboard, I want to see **what the site is waiting on me for**, so I can clear it in one sitting. This is the reason the CMS exists: Jake has been slow on photos and approvals for over a year.
2. When I have a new photo or result, I want to put it **where it shows on the real page**, so I can see it live before I publish.
3. When a price or service detail changes, I want to edit it and see the page update.
4. When I wonder how the site is doing, I want visits over time, top pages and sources at a glance.

## Surface map

| Screen | Surface type | Job | Change in this run |
|---|---|---|---|
| Home | Overview | 1, 4 | **New first block: "Needs you".** Stats move below, unchanged in substance |
| Pages | Index → Detail | 2 | **Reorganised:** one entry per real page, in the site's order (Home, About, Services, each service page, Results, Contact). Each page shows its spots in scroll order beside a preview of that page |
| Results, Services & prices, FAQs | Index → Detail | 2, 3 | Reskin only |
| Media library | Index | 2 | Reskin only |
| Change log, Settings | Form | n/a | Reskin only |
| Sign-in | Onboarding | n/a | Reskin in the chosen direction |

### "Needs you" (Home, first)
- **A short list, never a dashboard of cards.** One row per item: what it is, which page it's on, and one action that opens it in place.
- **Empty photo spots:** derived automatically. A spot still showing its built-in fallback counts as waiting for Jake's own photo. Group by page, give the count per page, and link to the spot.
- **Drafts not published:** derived from the existing draft state.
- **Approvals Akhil asks for:** for example the AI portrait on About, the "natural" claim, prices still to confirm, and the competition prep form.
  - Keep it lean: one small `requests` list in the CMS that Akhil adds to from Settings.
  - Jake answers each one with Approve or a note.
  - It needs a store field and a route. If that proves more than small, list it in the report and ship the derived items alone.
- **Done state:** "Nothing waiting on you" plus the date of the last change. The empty state is designed.

### Pages, reorganised
- **Group spots by the registry's `page` and `pagePath`** (`server/services/mediaSlots.js`), in the site's nav order. Don't hand-list them, so the new pages' spots appear as soon as their branches merge.
- **Each spot shows its fallback** clearly as "the site's built-in photo" until Jake replaces it.
- **The preview is the real page** at its route, scrolled to the spot being edited where possible.
- **Hands off `mediaSlots.js`:** the page sessions are changing it. Read its shape, don't edit it.

## Direction: the one stop

Follow app-kit step 3b. Show three directions on the **Home screen with "Needs you" populated**, plus one secondary screen (a Pages detail with its preview). Keep the data and layout constant, so only the brand varies.

All three come from the site's own system:
- the tone ladder: ice `#dbeaf3`, dim ice `#b8cbd6`, graphite `#20262a`, `#0c0e10`;
- Home's type;
- the salmon pill as the primary action, with deep cyan as the live signal.

Suggested spread (the session may better it):
- **A: Ice room.** Light ice chrome, graphite ink, hairlines over cards, salmon actions.
- **B: Graphite room.** The current dark layout, rebuilt on graphite with the site's type. Ice only on the live signal.
- **C: The path.** Graphite sidebar with ice work surfaces, the tone ladder used as wayfinding.

**How to stop for the pick:**
- Screenshot each direction at 1440×900 and 390×844, in a sheet (`docs/redesign/tools/sheet.py`).
- Send it with `SendUserFile`, then **end the turn** with a one-line question: "Which direction: A, B or C?" Never use the question tool, and never call `preview_start`.
- After the pick, delete the other two and run to done.

## Constraints

- **Unattended rule** (`PAGE-PLAYBOOK.md` rule 7): no `preview_start` and no Browser pane. The sandbox runs on port **3154** through `SKIP_BUILD=1 UI_AUDIT_PORT=3154 bash tools/ui-audit/serve.sh` in the background (it has `CMS_DEV_BYPASS`). Checks are headless only.
- **Files:**
  - Yours: `client/src/admin/**`, the dashboard tests, the sign-in page, and a new `requests` store field and route if needed.
  - Not yours: public pages, `mediaSlots.js`, and the public site's styles.
- **No regressions:** every existing dashboard test keeps passing. Update a test only when the markup it pins changed on purpose.
- **Copy rules:** no em dashes, no eyebrows, no tracked caps, no numbered labels, plain wording.
- **No commits, pushes, merges or credits.** Every user-facing change gets a `server/content/changelog.json` entry.

## Gate (done means all of these)

- `app-check.mjs` passes on every dashboard route and its `?state=` variants (empty, loading, error where the screen has them).
- Screenshots at 1440, 1280, 820 and 390, each read by eye.
- The keyboard pass on job 1 works: open the dashboard, clear one "Needs you" item, publish.
- `cd site/client && npx vitest run` and `cd site && npm test` both green.
- The `quality-bar.md` checklist is scored in `site/docs/redesign/CMS-DONE.md`, with the sheet of every screen.
- Not covered (say so): real phones, the production R2 and Dropbox paths, and Jake's own use.
