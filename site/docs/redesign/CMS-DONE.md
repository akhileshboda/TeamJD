# CMS meeting preview · 30 November 2026

The November 30 [CMS spec](CMS-SPEC.md) and [approved screens](approved/README.md) are the design baseline. Open the sandbox at `http://localhost:3100/admin`. It uses scratch content and disables external storage writes and mail.

- Questions are short rows with a live switch. The shared toolbar exposes status, search, selection and reorder. Selection controls appear only in select mode.
- Services and prices uses the Home service card design with prices, result photos and gaps. Photos shows cards in site order with a built-in image where available and a visible fallback otherwise.
- Media library has one upload button, with file drops accepted anywhere on the screen. Editors show the active tab. Home keeps the tablet lead photo higher in frame and shrinks service thumbnails before their strip can spill out of the card.

## Verification

- The Vite build succeeded. Frontend tests passed 216 of 216 and backend tests passed 252 of 252.
- Playwright verified a scratch question autosaved, appeared inside the live page preview, and stayed out of the public API until local publishing. The scratch question was removed. The About photo editor preview opened on a phone viewport.
- At 390px the first question starts 180px from the top, under the 230px limit. Phone checks covered selection, the actions sheet, reorder controls, service editor navigation, and a page-wide drop reaching file validation.
- The independent Home and Maxine editor review covered 390, 820 and 1440px. It found the editor tab and tablet photo crop issues fixed here. The Home photo strip overflow reported by the layout audit at 1280px was fixed and checked at 390, 820, 1280 and 1440px.
- The layout sweep recorded 159 scenarios. Four stopped on stale selectors: the tablet rail has no phone menu button, and Results selection uses card buttons after entering Select mode. Its spacing scale also flags the approved 22px module radius. The sweep overlapped the fixes and is a diagnostic record, with targeted browser checks covering the fixes on the final build.

- Eight primary routes showed no horizontal overflow at 390, 820 and 1440px. The phone Results Select flow was verified directly with its card button and actions capsule.
- App-kit ran 148 route/state/viewport checks with axe. It reported no overflow or console failures. The audit failed on radius, body-size, changelog placeholder wording, a loading-state layout heuristic and contrast. Radius reflects the approved 22px cards, and the changelog wording is historical. Darker labels and counters cleared all 16 targeted axe contrast rechecks across the four affected routes and widths.

Geometry evidence: `data/ui-audit/runs/cms-meeting/results.json`. App-kit evidence: `data/ui-audit/runs/cms-meeting-app/report.json` (before contrast fixes).

## Limitations

The preview uses a browser-emulated phone, development sign-in bypass and scratch content. Live uploads, mail delivery, and Jake's real device and content were outside this run. Homebrew Node cannot load its installed simdjson library; the sandbox and checks ran with the existing nvm Node.


## Browser review follow-up

- Home sizes its cards and figures to the viewport. At 1130 × 955, desktop document scroll fell from 61px to zero. It also fit at 1280 × 800, 1440 × 900, 1024 × 768, 820 × 1180 and 768 × 768. Phone retains its stacked layout.
- Results has a rebuilt toolbar with clear search, filter sliders and a checked-square Select control. Services shows each offer and price together, with client results below. Adding a result from a service preselects that service.
- The preview was sized to the viewport independently of the editor header. It now fills its grid row below the header. At 1130 × 955, the form and preview end together at 941px, with no page scroll. Phone and desktop sizes, fullscreen, and Escape were exercised.
- The earlier audit lacked vertical fit checks and did not cover the reported 1130 × 955 viewport. The new audit records vertical fit for Home and the desktop service editor, exercises the current Results selection controls, and keeps the phone menu scenario on phone widths. [The focused sweep](../../data/ui-audit/runs/cms-browser-polish/results.json) covered 28 scenarios with zero P1 findings. Lower-severity spacing and alignment candidates remain in the report.
- Build and 216 frontend tests passed. Browser checks also exercised Results filter and selection and intercepted a Services Add a result request to verify the selected service without writing data.

The follow-up at 1025 × 955 exposed an acceptance gap. The earlier check caught overflow but still passed when the card grid stopped short of the sidebar. Home now shares the spare height across card rows and keeps the section heading at its natural height. The fit gate checks both overflow and alignment with the sidebar. Both measured zero at the review size.

For a layout change, run the focused gate against the loopback sandbox from `site/`.

```sh
npm run review:cms
```

It checks viewport fit, opens Unpublished changes on Results to verify the draft link is clickable, and uses Cancel in the phone Results actions sheet. It captures the 1025 × 955 proof views and layout findings. Use the full sweep for release or explicit lock-in.

## CMS-wide pre-release polish · 30 November 2026

- Applied one CMS typography scale with native UI fonts, tighter hierarchy and consistent work surfaces and buttons. Public preview pages keep the site's own typography. The phone What's new shortcut lives in the bottom bar, where it cannot cover an edit action. The phone menu and selection sheet contain keyboard focus and return it when dismissed.
- Site numbers uses paired daily bars and shows enquiries. A quiet period has a plain empty state. What's new previews long updates with an accessible disclosure. Services cards keep price in the same place, and the active period and media filter are visibly selected.
- The editor now sizes its frame after accounting for the unpublished changes row and phone bar. Independent QA found the phone Posing preview overlapping the publish bar while a draft was pending. The repaired state clears the bar in Chromium and WebKit for Posing, Results and Photos. The focused review gate now includes the phone Posing case.
- Build passed. Frontend 216/216 and backend 252/252. The sandbox Questions walkthrough verified autosave, real-page preview, draft isolation, publication and public visibility, and removed its scratch record. Chromium and WebKit checks covered phone navigation and selection, invalid media drop, editor sizing, analytics controls, and rendering the signed-out form.
- [Layout sweep](../../data/ui-audit/runs/cms-release-final/results.json) covered 109 cases with no high-severity findings before the final phone preview and control corrections. [Final viewport contracts](../../data/ui-audit/runs/2026-11-30T04-49-13/results.json) passed all 14 cases, including pending phone preview. The [populated-screen axe and responsive matrix](../../data/ui-audit/runs/cms-release-final-accessibility/summary.json) covered 18 routes at 320, 390, 820, 1025 and 1440 px without findings in the rules and geometry checked. This does not certify accessibility.
- Client release still needs staging confirmation of real one-time-code delivery, storage uploads and access on Jake's device. The local sandbox disables mail and writes to external storage.
- The 152-case [app-kit diagnostic](../../data/ui-audit/runs/cms-release-app/report.json) reported no console, overflow, or axe failures. It did flag project radii, text-size heuristics, typography weight count, and historical changelog copy. CMS CSS now uses three explicit weights. The generic diagnostic was captured before this last typography adjustment and remains a failed diagnostic; it is not a release approval.

## Focused review gate hardening

- `npm run review:cms` passed all 14 local cases on the running sandbox. [Build and viewport evidence](../../data/ui-audit/runs/2026-11-30T05-01-22-119/results.json)
- Four regression tests covered missing or hidden layout elements, desktop overflow, Home underfill, phone publish-bar overlap, missing requested cases, stale asset references, and different CSS bytes at the expected URL. Run `node --test tools/ui-audit/layout-audit.test.mjs` from `site/`.
- The first live run flagged six desktop editor cases because the preview iframe received HTTP 304 for cached assets. The gate now requires verified bytes for each such asset in the same browser context. The final live run included those editor cases.

## Desktop and phone interaction walk

The local walk found three defects. The populated photo picker was clipped on desktop and put its actions out of reach on phones. Photos dropped queued saves on navigation. A delayed save response from one record could also overwrite the next editor’s revision. The fixes passed the 21-case CMS gate, 23 focused tests and the affected browser flows. [Walkthrough report](../../data/ui-audit/runs/cms-interaction-walk/report.md)
