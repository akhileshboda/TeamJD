# Page playbook: how the next page gets built


See the [design source map](../design-system/SOURCES.md) for current authority, exceptions and historical conflicts before using these details.
Written after About (2026-11-27). Read this, `CORRECTIONS.md` (every correction Akhil has given, as checks), `SITE-DIRECTION.md` and the page's section of it before touching a new page. The general version of this workflow, for the next client, now lives in agent-skills `skills/design/web-kit/references/site-run.md`. It works alongside agent-skills `START.md` (repo mode). Where they differ on this site, this file wins.

## Why About took so many rounds

| What happened | Cost | Root cause | The fix below |
|---|---|---|---|
| I built six body sections, then Akhil cut them to four acts about Jake and his results | A whole body build thrown away | I started the run-to-done after only act 1 was locked. Nobody had agreed the rest of the page | **Lock the act list** with the opening, in one approval |
| Photos repeated Home: the results strip, the finale, the opening's show photos. Later a "fresh" Jake photo turned out to be on Home and Contact | Akhil had to flag it, plus a rebuild | No inventory. I checked by memory and with a grep that only covered Instagram file names | **`tools/photos.mjs`** before designing, and again at the gate |
| Few real photos of Jake, found out mid-build | The body had to be designed around the gap late | Content wasn't checked against the page's job before design | **Kickoff pack** lists the photos and copy each act needs, and the gaps |
| Five portrait rounds, then two fixes after Akhil looked (hairline, halo on the cut-out) | Several round trips | No quality check written for the portrait | **Asset QC list** below |
| A loading screen and a scroll jump on page changes, both found by Akhil | Trust, plus an unplanned fix | The verifier loads one URL. It never clicks between pages | **`tools/navcheck.mjs`** at every gate |
| Every gate showed 500s from the sandbox (no Dropbox), and each needed explaining | Noise that hid real fails | The sandbox couldn't serve built-in photos | Fixed: `ASSET_REDIRECT_FROM_MANIFEST` in `tools/ui-audit/serve.sh` |
| I wrote five one-off screenshot scripts in the scratchpad | Time, and tools that died with the session | I didn't check `docs/redesign/tools/`, which already had `walk.mjs`, `targets.mjs` and `sheet.py` | **Tool index** below. Check it first |
| The CMS wiring went in late, section by section | Rework | Not part of the plan from the start | Every act names its **CMS source** in the act list |
| The copy was the old site's text, not Jake's voice | A weaker body | Jake hasn't answered the `SITE-DIRECTION.md` questions | Send Jake's questions **at kickoff, in parallel** |

## The workflow for a page

**1. Kickoff pack (no building yet).** Put these in one message, with one sheet of images:
- **The page's job,** from `SITE-DIRECTION.md`: the visitor's question and what they should leave believing.
- **The act list,** at most four acts. For each act:
  - one line on what it shows;
  - its tone (dark or light);
  - where its content comes from (a CMS collection, a photo spot, or copy in code);
  - its photos, by id.
- **The photo check:** run `node docs/redesign/tools/photos.mjs --sheet <dir>`. Every photo named in the act list must be unused elsewhere, or the reuse is flagged. Show the contact sheet.
- **Gaps and questions for Jake:** photos, wording and facts we don't have. Send them now, so they can come back while the build runs.
- **The opening:** built from the system (site-wide rule 1). Only where no locked act type fits: two or three comps built in the real fonts, colours and photos. Never generated frames of clients (Services' generated rounds were both rejected).

**Approval A:** Akhil locks the act list and the opening frame together. Nothing past act 1 gets designed until this lock exists.

**2. Act 1 live,** with its motion, matched to the frame. Run the asset QC on any generated or cut-out image before showing it.

**Approval B:** Akhil approves act 1 moving. A recording, not stills.

**3. Run to done,** without stopping:
- Write `<PAGE>-DONE.md` from the act list.
- For each act: edit, then look (`walk.mjs` / `targets.mjs`), then judge the three worst gaps, then fix.
- Stop only if a locked decision proves wrong, or something would cost credits.

**4. Gate, once.** Run these in order:
1. `bash docs/redesign/tools/build.sh`
2. `cd site/client && npx vitest run`, and `cd site && npm test`
3. The verifier, from the kit's tools folder: `cd ~/.cache/web-kit-tools && node ~/Github/agent-skills/skills/design/web-kit/scripts/verify.mjs --config <site>/verify.<page>.config.json --url http://localhost:3110 --full`. Run it from there because `site/` has its own Playwright without browsers.
4. `node docs/redesign/tools/navcheck.mjs`: every page opens from Home instantly and at the top, with no loader.
5. `node docs/redesign/tools/photos.mjs --page <Page>`: no repeats, unless Akhil approved one.
6. The fresh-eyes check: a subagent that hasn't seen the build scores the 1440, 820 and 390 captures against `CORRECTIONS.md`, line by line. Fix every fail.
7. A changelog entry, then a recording sent to Akhil.

**Approval C: ship.** Commit, deploy or publish only on Akhil's yes.

## Site-wide rules (locked by Akhil, 2026-11-28)

These replace per-page direction rounds. A page is built straight from the system and reviewed once.

1. **Build from the system:** no direction frames for new pages. Use the locked act types:
   - About's split, Services' opening, the pinned result stepper, the full-height split, the full-bleed stage, the framed act, a type-only close;
   - the tone ladder (ice `#dbeaf3`, dim ice `#b8cbd6`, graphite `#20262a`, `#0c0e10`);
   - Home's type, frames and pill buttons;
   - the motion vocabulary: kit acts with `--p`, the seam slide, lights rising from the floor, reveals.
2. **Never repeat a photo** across pages. For an existing layout, preserve the slot and flag missing live verification. Type-only was a historical option for new concepts.
   - **Exception:** CMS result photos may appear on Results and as proof on their own service page. That's what the results collection is for.
   - **Allocation:** each parallel page has its own list of unused photos (in its brief), so concurrent sessions never collide.
   - Run `photos.mjs --page <Page>` at the gate.
3. **Review once, when finished.** The page arrives built, gated and committed on its own branch, with a recording, a full-page capture and `<PAGE>-DONE.md`. Changes come back as one batch.
4. **Desktop, tablet and phone in the same run** (`site/.claude/skills/breakpoint-pass`). No stacked placeholders.
5. **Prices come last,** in the final act with the booking button, never in a heading (Akhil, 2026-11-27).
6. **No name or year captions** on photos of Jake. It's clear who he is.
7. **A session that runs unattended never waits on Akhil.**
   - It never calls `preview_start` or opens the Browser pane: both can wait on an approval only Akhil can answer.
   - On 2026-11-27 that froze all three parallel page sessions overnight, about 15 minutes after they started.
   - Use the [project preview instructions](../../AGENTS.md#one-review-loop) with a fresh build and headless review.
   - Only concurrent sessions need separate ports in their briefs, from 3141 up. All three picked 3140 on their own.
   - Anything that needs Akhil goes in the final report, and the run carries on.

## Rules learned on About

- **Four acts or fewer,** each about the page's subject. Supporting sections get folded into an act, not added after it.
- **Wired from the start.** Lists come from CMS collections, and every photo is a photo spot in `server/services/mediaSlots.js` with the default shown until Jake replaces it. Headlines stay in code, as on Home. If a spot is added or removed, the slot tests change with it.
- **No photo repeats across pages** without Akhil's yes. Results pages may reuse result photos, and that's their job.
- **No invented facts.** Result lines come from the CMS, and stats or claims come from existing copy or Jake.

## Asset QC: generated or cut-out images, before showing them

- **Likeness:** compare against real photos of the person, side by side: face shape, hairline, beard, age. Recorded failures: the hairline with a shaved strip, and a face that came out too smooth.
- **Cut-out edges on both page tones:** no backdrop halo over dark, no hard scissor edge over light. Pull the edge in about 1px, soften it, and recolour the edge pixels from inside the figure.
- **Seating:** a soft shadow onto a light background, sized to the light.
- **Log** every Flow job in the page's `ledger.md` (model, credits, kept or rejected).

## Tool index (`docs/redesign/tools/`)

| Tool | Use |
|---|---|
| `build.sh` | Build `site/dist` for the sandbox (preview `teamjd-sandbox`, :3110) |
| `walk.mjs` | A page one screen at a time: `URL=http://localhost:3110/about node walk.mjs 1440 900 <out>` |
| `targets.mjs` | Named sections at named sizes: `URL=… node targets.mjs <out> '[[1440,900,[[".about-jake",-40]]]]'` |
| `sheet.py` | Lay a folder of screens side by side for review |
| `recheck.mjs` | Re-measure tablet and phone QA findings, plus an overlap and overflow sweep |
| `photos.mjs` | Photo inventory: unused photos, repeats, `--page X`, and `--sheet <dir>` for a contact sheet |
| `navcheck.mjs` | Page-to-page navigation: instant, at the top, no loader, no errors |
| `fullpage.mjs` | Full-page captures at several widths for `<PAGE>-DONE.md`, with an overflow and console sweep: `URL=… node fullpage.mjs <out> 1440,1024,820,390,320` |
| `cut.swift` | Cut a person out of a photo with Apple Vision: `swiftc -O cut.swift -o /tmp/cut && /tmp/cut in.png out.png 0.5 0.5` |
| `cutclean.py` | Clean a cut-out's edge for both page tones (the Asset QC fix) |

The page verifier configs sit at `site/verify.config.json` (Home) and `site/verify.about.config.json`. Copy one for a new page and change `path`.
