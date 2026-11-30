---
name: teamjd-brand
description: Use for any new page or section of the Team JD site (Jake Dedert's coaching site), or any edit to its copy, type, colour, photos or motion, so it stays on-brand. Holds the tokens, type, motion rules, signature settings, section patterns and the never-do list, plus the command that checks a built page against them.
---

# Team JD brand

The project-scoped brand lock for the Team JD site, written from the shipped landing page on 26 November 2026 (branch `feature/landing-redesign`). Values come from `client/src/styles/home.css`, which stays the source of truth while the landing page is still changing: if this file and `home.css` disagree, `home.css` wins, and this file, `brand.json` and `docs/design-system/DESIGN.md` get updated together.

Built with the web-kit pipeline: technique `footage` used lightly (an inset frame of real photos with hard cuts, no generated clip), benchmarks **Lusion** (the inset frame with corner marks that opens on scroll, a register change) and **Lando Norris** (an athlete's personal brand, a scattered collage, a signature finale). Brief: `docs/redesign/BRIEF.md`. Full written system: `docs/design-system/DESIGN.md`.

## When to use this

Any new page, section, component, copy line or asset for Team JD. Read this file and `DESIGN.md` first, make the change, then run the check at the end. Stack: Express plus a Vite React SPA with a CMS (no Next.js). New page styles scope under a page root the way `.jd-home` does, so other pages don't change.

## Tokens

The semantic tier of `.jd-home` in `home.css`, as shipped:

```css
.jd-home {
  --bg: #0c0e10;            /* graphite-950, the dark tone */
  --ink: #eef3f4;           /* mist-100: 17.3:1 on --bg */
  --ink-2: #95a3a9;         /* mist-500: 7.5:1 on --bg */
  --rule: #2a3035;          /* graphite-700: hairlines only */
  --accent: #fa8072;        /* salmon-400: CTAs, focus, objects. Jake's logo hover colour */
  --accent-ink: #2b0c07;    /* text on a salmon fill: 7.3:1 */
  --accent-deep: #b64a39;   /* salmon as text on the room: 4.5:1 */
  --sky: #86cdee;           /* the tint: corner marks on dark */
  --accent-2: #16c9dd;      /* cyan-400: hover and word highlights on dark */
  --accent-2-ink: #04262a;  /* text on a cyan fill: 7.9:1 */
  --accent-2-deep: #0b8a99; /* cyan as display text on the room: 3.6:1, large text only */
  --room: #e4f1f6;          /* ice-100, the light tone */
  --room-ink: #0f191e;      /* text on the room: 15.5:1 */
  /* inside [data-tone='light']: --ink: var(--room-ink); --ink-2: #4c5c63 (6.0:1); --rule: #c3d6de */
  /* raised dark (service sweep): --graphite-900 #121518 */

  --face-display: 'Funnel Display', 'Manrope', system-ui, sans-serif;
  --face-text: 'Manrope', 'Manrope Fallback', system-ui, sans-serif;
  --text-display: clamp(56px, 8.7vw, 126px);
  --text-h2: clamp(40px, 5.6vw, 84px);
  --text-h3: clamp(24px, 2.2vw, 32px);
  --track-display: -0.035em;
  --grid-margin: clamp(20px, 2.8vw, 40px);
  --composition-gap: clamp(28px, 6.1vw, 88px);
  --gap-section: clamp(96px, 11vw, 168px);
  --frame-w: min(25vw, 360px);
  --ramp-vh: 20;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-2: 420ms;
}
```

- **Salmon** (`--accent`) is used for: the CTA pill, the nav CTA's fill and mark, focus rings, the steps progression line and reached nodes, the FAQ selected bar, an active service's note, "fit" in the finale, the period in the brand line. On the room, salmon text is always `--accent-deep`.
- **Cyan** (`--accent-2`) is used for: hover states and one highlighted phrase at most per section. On the room it is always `--accent-2-deep` and only at display size.
- **Sky** (`--sky`) is the corner marks on dark. Nothing else.
- Brand salmon and brand cyan never sit as text on the room (2.2:1 and 1.8:1).
- The canvas is never pure `#000` or `#fff`. `#000` only sits behind a loading photo.
- Section tone is set with `data-tone="dark"` or `data-tone="light"`; the nav flips its ink and glass by itself (`nav-glass.css`).

## Type

- **Display:** Funnel Display, weight 400 only. Headlines, flanking words, service names, step titles, FAQ questions, caption names, the finale. Sentence case, tracking -0.035em (-0.02em at 22 to 32px, -0.01em at 22 to 24px captions), leading 0.8 to 0.95.
- **Text:** Manrope 400, 500, 600. Body 15 to 17px at 1.5, nav 14px 500, buttons 15px 600, captions 12 to 13px.
- Both load from Google Fonts in `client/index.html` (CSP allows it); `utils/fontsReady.js` waits for both.
- Scale: `--text-display` (125px at 1440), `--text-h2` (81px), `--text-h3` (32px), plus the per-section sizes in `DESIGN.md` §3. No ad hoc sizes outside that list.
- Statement headlines 80px or more at 1440. No monospace, no tracked all-caps, no numbered "01" labels, no italics, no bold display.

## Motion rules

- Transform, opacity and clip-path only (plus colour). Everything eases with `--ease`; nothing snaps except the hero's photo cuts, which are hard cuts by design.
- Durations: 200 to 260ms photo swaps, 300 to 420ms hover and colour, 450 to 720ms reveals (service sweep 520, strip 560, photo wipe 720 with 80ms delay), 600ms page tone.
- Beats rise 28px and fade (`.beat`). Reveals wipe left to right.
- One living element per section, paused off screen (the finale frame cycles every 2400ms only while visible).
- Reduced motion comes from the kit's gates (`.is-reduced`, `gates.reduced`), live, never a one-shot media query: the hero drops its pin and room, cycles stop. Reduced transparency makes the nav solid.

## Signature settings

| Setting | Value |
|---|---|
| Signature element | The inset B&W frame (4:5, `--frame-w`) with four 1px sky corner marks (14px at -14px inset) that cuts through real photos of Jake with clients, then opens into the ice room. The same marks (12px at -12px) frame every photo below via `Framed.jsx`. |
| Act recipe | Hero: `section.act[data-act][data-stage="none"][data-span="4"]`, composition D (subject flanked by copy). Photos hard-cut at pin progress 0, 0.2, 0.34, 0.46; the room clips open from the frame's insets over 0.56 to 0.74; the room line beat is `0.74 1`; the nav flips at 0.64. |
| Subject box | The frame, centred, flanked by "In your" and "corner." at `--text-display`, sub and CTA under the right word. Phones: headline stacked above the frame, frame `min(72vw, 40svh)`. |
| Media look | Real photos only, `filter: grayscale(1) contrast(1.08)`, on `#000`, cropped tight to faces and connection (hero zoom 1.25 to 1.8x from a focus point). AI only for places, light, textures; never a person. |

## Components and section patterns

| Pattern | Markup | Notes |
|---|---|---|
| CTA pill | `FindYourFitLink.jd-cta` + `.jd-arrow` | 48px, radius 999, salmon fill, cyan on hover, 2px salmon focus. One per screen. |
| Text link | `.jd-link` | 1px underline, hover cyan (cyan-700 on the room) |
| Framed photo | `<Framed src alt style />` | every photo of a person |
| Nav | `Nav.jsx` + `nav-glass.css` | frosted (default) or liquid capsule, `?nav=`; glass CTA at rest, salmon fill grows on hover |
| Results strip | `.home-res`, `data-tone="light"` | head 4fr, snap strip, even tiles drop 72px, round arrows |
| Steps | `.home-how` | pinned statement + 16:9 frame, salmon line fills with scroll, four steps, no numbers |
| Jake | `.home-jake`, light | statement in Jake's voice ("I"), 12-col scattered collage |
| Services | `.home-svc`, dark | hairline rows, huge names, one open at a time, photo wipes in, no prices |
| Stage | `.home-stage`, dark | half-bleed B&W silhouette + headline, path links, one real quote |
| Questions | `.home-faq`, dark | question index (tabs, arrow keys) + sticky pane; `details` on phones; CMS wording |
| Close | `.home-fin` | logo, lead line, links; "Find your [frame] fit" as one link; "In your corner." edge to edge; disclosure |

No two adjacent sections share a skeleton. Compositions are unequal two-column splits that stack at 760px. Lists are divided by 1px hairlines, never boxed. Radius is 0 or 999.

## Voice and copy

- "We" when Team JD speaks, "I" when Jake speaks. Plain, warm, specific: "You talk to Jake, not a salesperson." / "We coach people who will never step on a stage, and people who will."
- Everyday change first, the stage second. Outcomes as feelings or abilities, never numbers.
- The one action label is "Find Your Fit" everywhere.
- The disclosure line in the finale is: "Photos of Jake and his clients are real."
- Only confirmed claims: ICN 2017 SA Titles Overall Men's Physique; three athletes to ICN Nationals in 2025. Ask Jake before any other figure.

## Never do

- No em dashes, no tracked all-caps, no numbered "01" labels, no italics for emphasis.
- No third accent; cyan is never a resting CTA fill; salmon and cyan at brand value never as text on the room.
- No cards, icon tiles, gradients, glows or content shadows; no radius other than 0 and 999.
- No colour photos, no second grade, no full-bleed person, no dissolves between photos in a frame, no generated people, no stock photos or line icons.
- No condensed all-caps on black (the competitors' look), no "Less X. More Y. Real Results.", no "specialists", "structure", "guesswork", "Free Discovery Call", no programme names as headlines.
- No prices on Home; no competition imagery as the first impression.
- No invented reviews, figures or counts.
- No stock words (journey, crafted, elevate, seamless, artisan, curated, unleash, leverage, robust, unlock, delve).

## How to check

Build, serve, then run the brand check against the live preview and the config next to this file:

```bash
cd site && npm run build
node ~/Github/agent-skills-legacy/skills/design/web-kit/scripts/brand-check.mjs --brand site/.claude/skills/teamjd-brand/brand.json --url http://localhost:3110/
```

`brand.json` lists the allowed fonts and colours, the colour tolerance, the radii in use, the accent and its maximum share, and banned fonts. `minDisplaySize` is left out because Home's h1 is visually hidden. Home scored 7/7 on 26 November 2026 (frosted and liquid nav). A failure names the element and the rule. Then run the kit verifier with `site/verify.config.json` and look at the screenshots it saves.
