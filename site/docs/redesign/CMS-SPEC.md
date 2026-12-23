# CMS spec: the dashboard rebuild (approved 2026-11-30)

See the [design source map](../design-system/SOURCES.md) for current authority, exceptions and historical conflicts before using these details.

Rebuild the look and layout of Jake's dashboard (`/admin`) to the approved comp, on every screen and at every width. Same features, same data, same routes.

Start with [AGENTS.md](../../AGENTS.md), then use this spec, the [reference index](approved/README.md) and the relevant entries in [CORRECTIONS.md](CORRECTIONS.md). This spec sets the current design and workflow. [CMS-BRIEF.md](CMS-BRIEF.md) records the original brief and its release checks.

## What was decided

| Decision | Answer |
|---|---|
| Type of home | A **site home**: what is on the site and its state. Not a task list, not a stats page |
| Home, in order | 1. Graphite lead card: results live, first result's photo, "Add a result". 2. "Last 30 days": visits, top source, one proportional bar of sources. 3. "Your service pages": one card per service with its result photos, counts and gaps; a service with no results gets the salmon outline and "Add the first result". 4. Three link rows: Questions, Photos, Contact and booking links |
| Look | White modules of different sizes on an ice-grey page, 22px radius, one graphite block, client photos, salmon only on the primary action and on gaps. Funnel Display for titles and key numbers at -0.035em; Manrope 500 for UI text |
| Desktop sidebar | Graphite, rounded, floating. Logo, Home, Results (count), Services (count), Questions (count), Photos and Site numbers. What's new, Settings, View the site and the signed-in person sit at the bottom. The current item has a lighter fill and a 2px salmon mark. Services opens the overview, where each card links to its editor. |
| Phone bar | A floating capsule at the bottom: menu button, logo, salmon "+" (Add a result) |
| Phone menu | Opens over the site's dark frosted overlay. Seven round frosted cells: Home fixed in the centre at 100px, six sections ringed around it at 70px, 32px between Home and the ring. Icon dead centre in each cell, label inside, count chip on the rim, salmon dot on Services. A salmon ring marks the current section; Home never moves. Below: one capsule with View the site and Sign out. Closes on the X, a backdrop tap or Escape. Scales down under 380px and 340px wide (see the comp's CSS) |
| What's new | On phones, a draggable bell button that snaps to the nearer side edge and never rests under the bar; salmon dot for unread. On desktop it stays in the sidebar |
| Icons | Phosphor Fill, from `approved/cms-icons/`. Copy the path data into the admin's icon component; add no dependency. No outline icons anywhere in the admin |
| Glass | Frosted glass only on things that float over content (bar, menu cells, link capsule, bell, overlays), using the public nav's recipe in `client/src/styles/nav-glass.css`. Content modules stay solid |

Exact sizes, colours and spacing are in `approved/cms-home.html`; read its CSS, the later rules win.

## Not designed yet: your call, inside these rules

- **Tablet (761 to 1024px).** Use the sidebar's existing icon-rail state; Home's modules go to two columns. Show it at the checkpoint.
- **Every other screen** (Results, a result, Services and prices, a service, Questions, Photos and the media library, Site numbers, What's new, Settings, sign-in, and every `?state=` variant). Carry the same modules, type, icons, radius and colour rules. Keep each screen's existing behaviour.
- **Section names.** The comp says "Questions" (was FAQs), "Photos" (was Pages and Media library, still two screens) and "Site numbers". Use the comp's names.
- **Enquiries.** Approved by Akhil on 2026-11-30 ("Yes, count them"): count enquiries and show the number as the third figure in "Last 30 days", with the previous 30 days beside it like visits. Count only: when `server/routes/enquiries.js` sends an enquiry successfully, record a timestamp (and the service asked about, if the form has it) through the analytics service; never store the name, contact details or message. Return it from `/api/admin/stats`. Add server tests. Until the first enquiry is counted the figure reads 0, with "counted from <date>" beneath it.
- **Unread dot on the bell.** Wire it only if `useChangelog` already knows what has been seen; otherwise no dot.

## Detail screens (locked 2026-11-30, after the first build of them was rejected)

The first pass recoloured the old screens. Akhil: "all of the cms detail screens are quite poor". Decide each screen's type from what it holds before styling it. This site has 29 results, 8 questions, 4 services and 9 pages: none of that needs a data table, a search box, filter dropdowns or a checkbox column.

Rules for every screen:
- **Content leads.** A title and at most one status line, then the content. No explanatory paragraph under the title and no "What Live, Offline and Unpublished changes mean" disclosure. On a 390px phone the first item starts within 230px of the top; measure it.
- **No tables.** Things with photos are cards; text things are rows; the four services are cards.
- **Bulk actions stay, behind a "Select" button.** No checkbox column at rest.
- **Salmon** marks a gap or the one primary action. Nothing else is red or salmon.
- **Phones:** the bell never overlaps a control, and it is hidden on editors.

| Screen | Build it as | Reference |
|---|---|---|
| Results | Photo cards grouped by service. Tabs: All, each service, Not on a service page, Off the site. The toolbar below. Chips on the photo: "No words yet" (salmon), "Off the site" (dark). A service with no results shows a dashed "Add the first result" tile. Two columns on phones. Each service's count on this screen includes results that are off the site; say so in the count line | `approved/cms-results.html` |
| A result, a service, a page, a question (editors) | Form groups on the left, live preview on the right. One status line under the title and one Publish button with "View on the site" beside it. Mark optional fields and name missing fields when Publish is pressed. White inputs with a 1px border and 12px radius. Long editors keep collapsible groups. On phones, Edit and Preview sit under the title and the bottom capsule holds the menu button, status text and Publish. In the shared editor for results, services and questions, a live record with unpublished edits also shows Discard changes beside the tabs on phones. It uses the same confirmation as desktop. | `approved/cms-result-editor.html` |
| Questions | Rows: the question, the first line of its answer, a live switch. Drag handles appear in "Reorder" | `approved/cms-rows.html` |
| Services and prices | The four service cards from Home, larger, each with its price, what's included, its result photos and its gaps. No search, no filter. "Reorder" stays a button | Home's service cards |
| Photos | One card per page of the site, showing the real page (reuse the preview component at small size if it performs; otherwise that page's first photo). The number of photo spots in quiet text, not red | Home's module style |
| Media library | Keep the grid. Upload becomes one button; dropping a file anywhere on the screen still works | as built |
| Site numbers | Visits for the period with one bar per day, then sources, pages viewed and enquiries, all in Home's bar style. No line chart, and a fall is one plain sentence, not red text | `approved/cms-site-numbers-layout.html` (layout only) |
| Settings, sign-in, What's new | Keep their structure; apply the type, input and module rules above | as built |

### The list toolbar (every list screen)

Akhil, on the first Results comp, which had loose "Search" and "Select" buttons: "the additional components like search etc dont make sense, why would you not add a toolbar". A list's controls are one designed component with states, never loose buttons.

- **One white module** above the list, sticky under the page header. Every control is 44px high on one centre line (measured in the comp: one line at 1440).
- **Left:** the status filter as a segmented control with counts: All, Live, Off the site, and Unpublished changes only when there are some. These are the list's existing status filters.
- **Right:** a search field (always visible, 250px, grows and takes an outline when in use, with a clear button), a "Filter" button holding the screen's other filters (Results: who it's for, category), a divider, then "Select".
- **When a search or filter is active:** a second line inside the same module: "Showing 3 of 29", one removable chip per filter, "Clear all". The Filter button shows a count.
- **Select mode:** the same module turns graphite and becomes the selection bar: "3 selected", "Select all 29", then only the bulk actions that apply to the chosen items (Go live, Take off the site, Publish changes, Delete in salmon), a divider, "Done". Cards show a check circle; chosen cards get a salmon outline. Confirmations stay as they are today.
- **A card on hover (desktop):** a check circle top left, which enters select mode, and a "more" button top right with Open, Take off the site or Put on the site, Delete.
- **Phone:** the module holds search, a Filter icon button and Select on its first line, and the status filter on a second line that scrolls sideways. In select mode the top bar shows the count, "Select all" and "Done", and the bottom capsule becomes one "Actions for 3 results" button. A long press on a card enters select mode. The page title and its status line share one line; the first card starts 208px from the top in the comp.
- **Lists without some of these** (Questions, Services, Photos) use the same module and leave out what they don't have. A screen with four items shows no search.
- Group headings show the count on the right; drop the longer note on phones.

Reference: `approved/cms-results.html` with `&st=search` and `&st=select`, and the two toolbar captures.

Known flaws in the comps, do not copy them: a few black tiles are records whose image my data copy could not reach; on the phone editor the Edit and Preview tabs sit above the back link (put them under the title).

## Rules

- Work in this checkout, on `feature/landing-redesign`. It holds other people's uncommitted work: touch only `client/src/admin/**`, the admin's tests, `server/routes/admin*.js` if a screen needs data it lacks, `server/routes/enquiries.js` and `server/services/analytics.js` with their tests for the enquiry count only, `server/content/changelog.json`, and `docs/redesign/CMS-*.md`. Commit nothing, switch no branch, never touch `.claude/launch.json`.
- The current Home (`pages/Home.jsx`, `home-dashboard.css`) is an earlier, rejected build. Replace it; keep its data loading (`/api/admin/gaps`, stats) where it fits.
- Every number and name comes from live data. No invented facts, dates or greetings. No em dashes, eyebrows or tracked capitals.
- Keep this local rebuild in the sandbox. Follow the authorization requirements in `AGENTS.md` for release and external actions.
- One changelog entry in `server/content/changelog.json` for the redesign.

## Loop

1. Reproduce the affected state or get the smallest changed screen running in the loopback sandbox. Work from the current references. If a material direction is open, show one rendered comparison early and recommend a choice. Continue the covered work without waiting for mentor review.
2. Run the relevant checks and compare changed screens with the reference at affected widths. For viewport work, use `npm run review:cms` from `site/`. To check a single case on an already-built preview, use `node tools/ui-audit/layout-audit.mjs --set admin --fit-only --only <scenario> --expect-build dist/index.html`. Hand over one working preview, the comparison, and the actual results. Record any new correction in the ledger.
3. For release or explicit lock-in, use the frontend and backend suite results for the candidate, the full dashboard layout sweep, `app-check.mjs --axe` with `cms-app-check.config.json`, and fresh-eyes review of Home and one editor. Check the agreed 1440, 1280, 820 and 390 widths and keyboard editing and publishing. At release, keep the staging checks for real sign-in, uploads and Jake's device. Record the evidence, failures and outstanding checks in `CMS-DONE.md`.

Measure size and spacing changes at the reported viewport. If a check fails again after a relevant change, diagnose the cause and switch approach. Raise only issues that require a material decision or authorization.
