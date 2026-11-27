# Contact: done list (production run, 2026-11-28)

Built from `CONTACT-BRIEF.md` and the site-wide rules in `PAGE-PLAYBOOK.md`, in one run with no direction frames. Quiet and useful, no signature moment. Left uncommitted in the session's worktree for Akhil's review.

| Act | Tone | It shows | Source | Status |
|---|---|---|---|---|
| Opening | darkest `#0c0e10` | "Let's find your fit." One line on what Find Your Fit does, the Find Your Fit button, and quiet links to booking and the form. The reel sits under it in a 21:7 frame with corner marks, in black and white. | Headline in code; reel is the `contact.reel` spot with its trim | built |
| Visit | ice `#dbeaf3` | "Train with me in person." Form First Studio and its address, a line on in-person versus online, and a directions link. A type-led map poster (the suburb, a quiet street grid, a salmon pin) that loads the Google map in the same frame only when "Show the map" is clicked. | The personal training service's `venue` in the CMS. Settings have no address field, and the venue is where the dashboard already keeps it | built |
| Write | dim ice `#b8cbd6` | "Ask me directly." Email, Instagram and Facebook as plain links, beside the enquiry form, restyled to the system. | Settings (`contact`) | built |
| Book | graphite `#20262a` | "Book straight in." One row per service: its name, two facts, the price and the booking button. It ends with "Not sure which is you?" at display size and Find Your Fit. Competition prep goes to its own page and application gate, never to a booking or Typeform link. | The `services` collection, with `utils/bookingLinks.js` | built |

Prices sit only in the last act, beside the buttons (rule 5).

## Changes outside the page
- **Photo spots:** `contact.social-1` to `-7` are gone from `server/services/mediaSlots.js` (the strip repeated Home), and `ContactSocialCarousel` and its test are deleted. The sandbox CMS had no uploads in those spots, so nothing is orphaned. `contact.reel` stays.
- **CSP:** `frame-src` now allows `https://www.google.com` for the map, with a test assertion. Nothing loads from Google until the click (checked: 0 Google requests before it, the map after it).
- **The form** moved into `components/contact/ContactEnquiry.jsx`. Its endpoint, payload, validation, honeypot, Turnstile and labels are unchanged, and the five form tests in `pages/Contact.test.jsx` pass as they were. Only its look changed: ice fields with a 4:1 border on dim ice, and Home's pill button.
- `App.jsx` preloads `services` with Contact, so the page renders complete on first paint.
- **New tool:** `tools/fullpage.mjs` takes full-page captures at several widths, with an overflow and console sweep.

## Gate
- **Tests:**
  - client 281/281;
  - server 242/243. The one failure is `deploy.test.js` "production drops no SSH arguments…": its fake rsync copies `node_modules`, which in this worktree is a symlink to the main checkout ("src and dest cannot be the same"). The same file passes 8/8 in the main checkout, and this change doesn't touch deploy code.
- **`verify.mjs --full`** (`verify.contact.config.json`), Chromium:
  - pass: seo, a11y (axe), overflow at 1440/1024/390/320, console, requests, reduced motion live and on load, blocked media, and the design tier (fonts, type scale, heading devices, four distinct section skeletons, registers, placeholders);
  - **fail, desktop and laptop weight:** initial JS is about 1.3 MB gz against a 250 KB budget. That's YouTube's player for the licensed Nike reel, which plays on screens wider than 640px. Phones pass (125 KB). It goes away when Jake uploads his own reel to `contact.reel`, which then plays as a file from R2. The old Contact page carried the same cost;
  - warn: touch targets on phones. These are inline links whose box is 28px tall but which already have Home's invisible 44px hit area, plus the shared nav and footer.
- **WebKit:** the sandbox's report-only CSP has no R2 origin and blocks axe's injected script. That causes the console, a11y and media fails Services also recorded as a known limit.
- **`navcheck.mjs /contact`:** Home to Contact is instant and opens at the top, with no loader.
- **`photos.mjs --page Contact`:** one photo, the reel poster. No repeats.
- **Breakpoints:** `fullpage.mjs` at 1440, 1024, 820, 390 and 320 shows no sideways overflow. Tablet stacks each act. Phone stacks with phone type sizes and a 4:3 poster for the reel (only the poster shows under 640px).
- **Map click,** checked headlessly: the iframe loads Form First's pin and focus moves to the map.

## Captures (gitignored, `docs/redesign/explore/contact-direction/`)
- Full page: `full-1440.png`, `full-1024.png`, `full-820.png`, `full-390.png`, `full-320.png`
- Recordings: `contact-motion-1440.mp4` and `contact-motion-390.mp4` (Home, then Contact, a scroll down, and the map clicked open)

## Not checked
- A real enquiry send. The sandbox has no Turnstile keys, so the form shows "Security check unavailable" and stays disabled, as it does in any local run. The form tests cover the request.
- A real phone or Safari. Only headless Chromium and WebKit were used.
- The Find Your Fit overlay itself is unchanged and wasn't re-tested beyond its links.

## For Akhil or Jake
- **The reel:** the kept Nike film has burned-in Japanese subtitles and black split-screen frames in places, and it's the page's whole weight cost. Jake's own reel in `contact.reel` fixes both.
- **The address lives on the personal training service** (Dashboard → Services → Personal Training → venue), not in Settings. If you'd rather have it in Settings, that's a new settings field.
- **The privacy policy** doesn't mention Google Maps. The map only loads on click, but a line there would match how the policy treats Turnstile and Resend.
- **Comp prep's application link** in the CMS is still the placeholder (`REPLACE-WITH-COMP-PREP-FORM-ID`). Contact sends people to the comp prep page, not to that link.
- **Follow-up:** the old Contact page's CSS (`contact-hero`, `contact-services`, `contact-connect`, `contact-social-*` and so on in `globals.css`) is now unused. It's interleaved with other rules in shared media queries, so it was left for a separate cleanup.
- **The footer's** small capitalised column labels ("PAGES", "SERVICES") come from the shared site footer, as on About and Services.
