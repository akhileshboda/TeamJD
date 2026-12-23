---
name: layout-audit
description: Measure and screenshot the Team JD dashboard (/admin) and public site for spacing, alignment, container and overflow defects at six viewport widths. Use when asked to audit, QA or polish UI layout, check gaps/misaligned cards/spacing, verify a CSS change didn't regress layout, or before shipping UI work.
argument-hint: "[admin|public|all] [scenario ids] [viewports]"
---

# Layout audit

A deterministic DOM-geometry sweep plus screenshots, for the Team JD site in `site/`.
Use only for layout measurements. Start with the [project route](../../../site/AGENTS.md)
and its verified scratch preview. The matching interaction and an adjacent regression
still need real browser actions. Confirm each finding visually against the
[design sources](../../../site/docs/design-system/SOURCES.md).

## 1. Start the sandbox (never the real data)

Follow the project route for the server command. Use the same free port for the
audit with `--base http://localhost:3100` (replace 3100 if needed).

`serve.sh` runs the built app with sign-in bypassed, asset sync off, blank R2/Dropbox/Resend
credentials, and scratch data in `site/data/ui-audit/` (gitignored). It seeds ~120 days of fake
visits on first run (`node tools/ui-audit/seed-analytics.js` re-seeds). Do not point audits at
`npm run dev` with a real `.env`: that `.env` can reach real storage (R2 and Dropbox).
Rebuild (`serve.sh` without `SKIP_BUILD`) after any CSS/JSX change you want to measure.

The sandbox enables `ASSET_REDIRECT_FROM_MANIFEST`. Built-in photos can load
from public copies. Record broken assets separately from geometry findings.
Only photos verified directly on Jake’s live site qualify for selection. Follow
the design sources above for evidence and permissions.

## 2. Run the sweep

```bash
cd site
node tools/ui-audit/layout-audit.mjs --base http://localhost:3100 --expect-build dist/index.html --set admin                       # whole dashboard
node tools/ui-audit/layout-audit.mjs --base http://localhost:3100 --expect-build dist/index.html --only admin-home,admin-faqs --viewports phone,wide
node tools/ui-audit/layout-audit.mjs --base http://localhost:3100 --expect-build dist/index.html --set public
node tools/ui-audit/report.mjs data/ui-audit/runs/REPLACE_WITH_RUN_ID              # merge + dedupe → findings.md
```

Scenarios live in `site/tools/ui-audit/scenarios.mjs`: routes, mocked empty/loading/error
states, editor discovery, and interactive states driven by an `after(page)` hook (drawer open,
collapsed sidebar, bulk select, reorder, media picker). Viewports: phone 375, tablet 768,
laptop 1024, desktop 1280, wide 1440, xl 1920. `--concurrency 3` is the default. Results are
saved after every capture, so rerunning with the same `--out` resumes an interrupted run.

Output per capture in `shots/`: `<scenario>@<viewport>.top.png` (the viewport as a person sees
it, sticky bars in place; review these first), `.png` (full page; sticky bars land wherever the
scroll left them, so ignore their position), and `.annotated.png` (P1 red, P2 amber boxes
numbered in finding order). `node tools/ui-audit/crop.js <png> <top> <height>` cuts a band out of
a tall full-page shot for review.

On Git Bash, set `MSYS_NO_PATHCONV=1` before passing paths like `/admin` to helper scripts.

## 3. What the checks mean

| Check | Sev | Meaning |
|---|---|---|
| `page-overflow`, `content-spill`, `clipped-text`, `overlap` | P1 | Something is visibly broken |
| `edge-misaligned` | P2 | Stacked cards' outer edges miss by 1–12px |
| `inner-edge-misaligned` | P2 | Cards share an edge but their content insets differ |
| `heading-misaligned` | P2 | Heading text is 2–12px off the card below it |
| `uneven-rhythm` | P2 | Space after cards varies on one page |
| `gutter-mismatch` | P2 | Side-by-side gap differs from stacked gap |
| `peer-mismatch` | P2 | Sibling cards disagree on radius or horizontal padding |
| `asymmetric-padding` (L/R) | P2 | Content sits off-centre in its card |
| `small-touch-target` | P2 | Under 24px tap target at phone/tablet widths |
| `layout-shift` | P2 | CLS > 0.05 while loading (skeleton ≠ content size) |
| `off-scale-*`, `asymmetric-padding` (T/B), `long-measure` | P3 | Token hygiene: value not on the 4px spacing or 6/8/12/16/24 radius scale |

The scale comes from `site/client/src/styles/globals.css` `:root` (`--space-*`, `--radius-*`).
The dashboard's `--jd-radius` (10px) is itself off that scale.

## 4. Confirm, then report

The script finds candidates; a reviewer decides. For each P1/P2: open the annotated shot,
confirm it is visible and not intended, find the rule in `site/client/src/admin/admin.css` or
`site/client/src/styles/globals.css` (grep the class in the selector), and record
route · state · viewport · selector · measured vs expected · file:line · screenshot. Drop false
positives. Things the geometry can't see (stats floating mid-card, text blocks capped far short of
their panel, hierarchy, icon/label baselines) come from a visual pass with the Playwright MCP
browser or the screenshots.

Optional only on request: `/impeccable audit <target>` / `/impeccable polish` (design quality; never
`live` or `generate`) and `/web-design-guidelines <files>` (code review against Vercel's rules).

## 5. Lock fixes in

When fixing, rerun the same scenarios and viewports and diff the finding counts. Fixes should
land with Playwright `toHaveScreenshot` baselines for the touched screens (see the action plan
in `docs/ui-audit/`).
