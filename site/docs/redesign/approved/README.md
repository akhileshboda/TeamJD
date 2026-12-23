# Approved references

Approved choices and supporting references for comparing a new capture. The decision column records which picks were explicit and which references were shown for context.

Akhil's November 30 browser feedback supersedes the nested Services links in the desktop captures. Use one Services sidebar entry and open individual editors from the service cards.

| File | What | Decision |
|---|---|---|
| `cms-home.html` | Dashboard Home and navigation, a static comp on real data. Open it over HTTP (`python3 -m http.server` in this folder). Phone states: `?nav=bottom` closed, `?nav=bottom&open=1&still=1` menu open | 2026-11-30, over a stats-led alternative |
| `cms-home-1440.jpg` | The comp at 1440 | 2026-11-30 |
| `cms-home-390-closed-and-menu.jpg` | The comp at 390: closed, and the menu open | 2026-11-30 |
| `cms-icons/` | The twelve Phosphor icons used (v2.1.1, MIT): Fill for sections and the bell, Bold for bar controls | 2026-11-30 |
| `cms-results.html`, `cms-results-toolbar-1440.jpg`, `cms-results-toolbar-390.jpg` | Results list as photo cards grouped by service, with its toolbar in three states. States: default, `&st=search`, `&st=select`. Phone: add `?nav=bottom` first | 2026-11-30, over a rows layout; toolbar added after Akhil asked for one |
| `cms-result-editor.html`, `cms-result-editor-1440-and-390.jpg` | A result's editor: form groups, live preview, one status line, and on phones the capsule as the editor's bar | Working reference shown with the list on 2026-11-30. Explicit approval is open. |
| `cms-rows.html`, `cms-rows-1440-and-390.jpg` | Rows for lists without photos, such as Questions | Rejected for Results on 2026-11-30. Retained as the working reference for Questions. |
| `cms-site-numbers-layout.html` | Layout only, for Site numbers: visits with daily bars, sources, pages viewed. Its sidebar and icons are out of date; ignore them | Shown on 2026-11-30. Rejected as the Home direction and retained as a reference for Site numbers. |

The build spec for these is `../CMS-SPEC.md`. The public site's references are the live pages: Home (`/`) and About.

Rejected, so don't go back to them (all 2026-11-29 and 11-30): the triage "looks" switcher; editorial or award-site layouts; a "needs you" task list as the lead; a stats-led Home; a flat hairline Linear-style page ("zero brand"); pale cards on a pale page; a phone tab bar; a phone text-list sheet menu; outline (line) icons; hexagon menu cells; detail screens that are the old tables recoloured (checkbox tables, search and filter dropdowns for a handful of items, a help paragraph above the content, a "Required" pill on every field).
