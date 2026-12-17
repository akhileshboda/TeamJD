# Team JD design system

See the [design source map](SOURCES.md) for current authority, exceptions and historical conflicts before using these details.

The written system for the Team JD site (Jake Dedert, physique and body-composition coaching, Adelaide and online). Read this before building any new page or section.

- **Derived from shipped code, 26 November 2026.** The values below are copied from `client/src/styles/home.css` (the `.jd-home` primitives and semantics), `client/src/styles/nav-glass.css` and `client/src/components/home/*.jsx` on branch `feature/landing-redesign`. The landing page is still changing. **When this file and `home.css` disagree, `home.css` wins.** Update this file, `site/.claude/skills/teamjd-brand/brand.json` and the visual reference together.
- **Why it looks like this:** `docs/redesign/BRIEF.md` (§5 direction, §10 signature, §12 to §13 palette and type). Audience research: `docs/redesign/research.md`.
- **Brand lock for agents:** `site/.claude/skills/teamjd-brand/` (the skill plus `brand.json` for web-kit `brand-check.mjs`).
- **Visual reference:** the Team JD design system artifact (private, in Akhil's Claude gallery).

## 1. The idea in one paragraph

"In your corner." Real black-and-white photos of Jake with his clients sit in an inset 4:5 frame with corner marks, flanked by huge type on Jake's dark graphite. As the visitor scrolls, the frame cuts through four photos, then opens into a pale ice-blue room. The same corner marks come back to frame every real photo below. The page alternates dark graphite and the ice room, salmon carries every action, and cyan only ever highlights or answers a hover. Everyday change comes first and the stage second, because the page exists to break the assumption that Jake only coaches bodybuilders.

## 2. Colour

### Primitives (home.css)

| Token | Hex | Role |
|---|---|---|
| `--graphite-950` | `#0c0e10` | The dark tone: page background (`--bg`) |
| `--graphite-900` | `#121518` | Raised dark: the service row's hover sweep |
| `--graphite-700` | `#2a3035` | Hairline rules on dark (`--rule`), the finale's brand line |
| `--mist-500` | `#95a3a9` | Secondary text on dark (`--ink-2`) |
| `--mist-100` | `#eef3f4` | Primary text on dark (`--ink`) |
| `--ice-100` | `#e4f1f6` | The light tone, "the room" (`--room`) |
| `--sky-400` | `#86cdee` | The tint: corner marks on dark (`--sky`) |
| `--cyan-400` | `#16c9dd` | Secondary accent: hover, word highlights on dark (`--accent-2`) |
| `--cyan-700` | `#0b8a99` | Cyan deepened for display text on the room (`--accent-2-deep`) |
| `--cyan-950` | `#04262a` | Text on a cyan fill (`--accent-2-ink`) |
| `--salmon-400` | `#fa8072` | Primary accent: CTAs, focus, objects (`--accent`). The hover colour of Jake's logo. |
| `--salmon-700` | `#b64a39` | Salmon deepened for text on the room (`--accent-deep`) |
| `--salmon-950` | `#2b0c07` | Text on a salmon fill (`--accent-ink`) |

Two values live outside the primitive list: `--room-ink: #0f191e` (text on the room) and, inside `[data-tone='light']`, `--ink-2: #4c5c63` and `--rule: #c3d6de`. Photos sit on `#000` while they load.

### Semantic roles

| Semantic | Dark tone (`data-tone="dark"`) | Light tone (`data-tone="light"`, the room) |
|---|---|---|
| Ground | `--bg` graphite-950 | `--room` ice-100 |
| Ink | `--ink` mist-100 | `--room-ink` #0f191e |
| Ink 2 (body, captions) | `--ink-2` mist-500 | #4c5c63 |
| Rule | `--rule` graphite-700 | #c3d6de |
| Corner marks | `--sky` | `--accent-2-deep` |
| Accent as text | `--accent` salmon-400 | `--accent-deep` salmon-700 |
| Highlight word / hover | `--accent-2` cyan-400 | `--accent-2-deep` cyan-700 |
| CTA fill | `--accent` with `--accent-ink` | same (the fill carries its own ink) |
| CTA hover fill | `--accent-2` with `--accent-2-ink` | same |

### Colour rules

- **Salmon is the action colour.** The CTA pill, the nav CTA's fill, focus rings, the steps progression line and its reached nodes, the FAQ selected bar, the "fit" in the finale, the period in the brand line, and an active service's note. On the room, salmon as text is always `--accent-deep`.
- **Cyan answers and highlights.** Hover states (CTA, links, finale links and "fit") and the occasional highlighted phrase. On the room it is always `--accent-2-deep`, and only at display size (3.56:1 passes for large text only).
- **Sky is the tint.** Corner marks on dark. Nothing else.
- **Never put brand salmon or brand cyan as text on the room.** They measure 2.17:1 and 1.75:1 there.
- **Never pure `#000` or `#fff` as a ground.** `#000` only appears behind photos.
- **No gradients, no glows.** The nav's glass sheen is the one gradient on the site.

### Measured contrast (WCAG 2)

| Pair | Ratio | Use |
|---|---|---|
| mist-100 on graphite-950 | 17.28 | Body and display on dark |
| mist-500 on graphite-950 | 7.45 | Secondary text on dark |
| salmon-400 on graphite-950 | 7.73 | Accent text on dark |
| cyan-400 on graphite-950 | 9.61 | Hover text on dark |
| sky-400 on graphite-950 | 11.03 | Corner marks |
| mist-100 on graphite-900 | 16.37 | Active service row |
| salmon-950 on salmon-400 | 7.25 | CTA label |
| cyan-950 on cyan-400 | 7.93 | CTA label on hover |
| #0f191e on ice-100 | 15.46 | Ink on the room |
| #4c5c63 on ice-100 | 6.03 | Secondary text on the room |
| salmon-700 on ice-100 | 4.52 | Accent text on the room (just passes) |
| cyan-700 on ice-100 | 3.56 | Highlight display text on the room (large text only) |
| graphite-700 on graphite-950 | 1.45 | Hairlines and the decorative brand line only |
| #c3d6de on ice-100 | 1.30 | Hairlines on the room only |
| salmon-400 on ice-100 | 2.17 | **Fails.** Never text or focus on the room |
| cyan-400 on ice-100 | 1.75 | **Fails.** Never text on the room |

**Known gaps in the shipped code (flagged, not fixed here):**

1. `.jd-cta:focus-visible` and `.jd-link:focus-visible` use `--accent` (salmon-400) on light sections too, so the focus ring is 2.17:1 on the room. It should switch to `--accent-deep` (4.52:1) inside `[data-tone='light']`, as the results arrows already do.
2. `.jd-link:hover` on the room is cyan-700 at body size, 3.56:1 (below 4.5:1 for small text). A hover state only, but darker ink would pass.
3. The results arrow buttons draw their outline with the room's hairline (`#c3d6de`, 1.30:1), below 3:1 for a control boundary.

## 3. Type

| Role | Face | Weights | Where |
|---|---|---|---|
| Display | **Funnel Display** (SIL OFL) | 400 only | Headlines, flanking words, service names, step titles, FAQ questions, captions' names, the finale |
| Text | **Manrope** (SIL OFL) | 400, 500, 600 (700, 800 loaded) | Body, labels, nav, buttons, captions |

Both load from Google Fonts in `client/index.html` (allowed by the CSP). Manrope has a metric-matched Arial fallback (`'Manrope Fallback'`, `globals.css`); `utils/fontsReady.js` holds first paint up to 1.2 s for both faces. Stacks: `--face-display: 'Funnel Display', 'Manrope', system-ui, sans-serif` and `--face-text: 'Manrope', 'Manrope Fallback', system-ui, sans-serif`.

### Scale (fluid, values at 1440 in brackets)

| Style | Size | Line height | Tracking | Used for |
|---|---|---|---|---|
| Display (`--text-display`) | clamp(56px, 8.7vw, 126px) [125] | 0.8 hero, 0.92 Jake | -0.035em | Hero flanking words, the Jake statement |
| Finale action | clamp(64px, 10vw, 156px) [144] | 0.85 | -0.035em | "Find your [frame] fit" |
| Finale brand line | fitted to the width (`--fit`) | 0.8 | -0.045em | "In your corner." edge to edge |
| Service name | clamp(44px, 7.4vw, 108px) [107] | 0.95 | -0.035em | Service rows |
| Steps statement | clamp(56px, 7vw, 108px) [101] | 0.86 | -0.035em | "You don't need to be fit to start." |
| Room line | clamp(40px, 6.2vw, 96px) [89] | 0.95 | -0.035em | The line in the opened room |
| H2 (`--text-h2`) | clamp(40px, 5.6vw, 84px) [81] | 0.92 | -0.035em | Section headlines |
| Stage H2 | clamp(44px, 5.2vw, 80px) [75] | 0.92 | -0.035em | The stage headline |
| Step title (h3) | clamp(36px, 3.6vw, 56px) [52] | 0.95 | -0.035em | Steps |
| Stage path | clamp(28px, 2.6vw, 40px) [37] | normal | -0.035em | Competition prep, Posing links |
| H3 (`--text-h3`) | clamp(24px, 2.2vw, 32px) [32] | 1.1 to 1.15 | -0.02em | FAQ answer title, finale lead line |
| FAQ question | clamp(22px, 2vw, 30px) [29] | normal | -0.02em | The question index |
| Caption name | 22 to 24px | normal | -0.01em | Result and collage names |
| Body large | 17px | 1.5 | 0 | Hero sub |
| Body | 15 to 16px | inherited | 0 | CTA, price notes, quotes, sub-copy |
| Small | 13 to 14px | inherited | 0 | Nav (14, 500), path notes (14), meta and captions (13) |
| Micro | 12px | inherited | 0 | Photo captions, legal line, quote attribution |

### Type rules

- Display is always Funnel Display 400, sentence case, tight negative tracking. Never bold it, never italicise it.
- One highlighted word or clause per headline at most, in colour, never italic: "Change looks different on *everyone*." (salmon-700 on the room), "Either way, Jake writes your plan..." (cyan-700 on the room).
- **No tracked all-caps, no monospace, no numbered "01" labels.** The FAQ index and the steps carry no numbers.
- Headlines that make a statement sit at 80px or more at 1440.
- Body text runs 30 to 46ch wide (`max-width` in ch on every paragraph).
- Keep `h1` to one per page. On Home it is visually hidden ("In your corner.") and the split display words are `aria-hidden`.

## 4. Space and grid

| Token | Value | Use |
|---|---|---|
| `--grid-margin` | clamp(20px, 2.8vw, 40px) | Page side margin, every section |
| `--composition-gap` | clamp(28px, 6.1vw, 88px) | Gap between the two halves of any composition, and around the hero frame |
| `--gap-section` | clamp(96px, 11vw, 168px) | Top padding of a major section (services) |
| `--frame-w` | min(25vw, 360px); phones min(72vw, 40svh) | The hero frame's width |

Section padding is set per section on purpose (no two sections the same height): results 150/140, steps 160/170, FAQ clamp(96, 11vw, 160), Jake clamp(96, 12vw, 170) / clamp(110, 12vw, 180), stage copy clamp(80, 9vw, 140), finale clamp(64, 7vw, 110) / 28. Phones collapse to 56 to 110px top and bottom with 20px sides.

**Grid.** Compositions are two unequal columns: 4fr / 8fr (results), 6fr / 5fr (steps), 7fr / 5fr (Jake head, FAQ), 8fr / 4fr (service strip), 1fr / 1fr (stage, half-bleed). The Jake collage is a 12-column grid with staggered offsets (tiles at 1/5, 6/9, 10/13, 2/4, 5/9, 10/12, vertical offsets -60 to 120px). One breakpoint: **760px**, where every composition stacks to one column.

## 5. Geometry

- **Radius (soft corners, Akhil 2026-11-29):** fields and inputs `12px` (`--radius-field`), panels, menus and dialogs `20px` (`--radius-panel`: the Services menu, Find Your Fit, the results viewer, the booking checkpoint), `999px` for pills and circles (CTA pill, nav CTA, arrows, the nav capsule). Framed photos with corner marks, and full-bleed sections, stay square.
- **Hairlines:** 1px `--rule`. They divide lists (service rows, FAQ index, stage paths, Jake meta), never box content.
- **Corner marks:** four 1px L-shaped corners, 14px long at an inset of -14px on the hero frame, 12px at -12px on every other photo. Sky on dark, cyan-700 on the room.
- **Frame ratios:** 4:5 for people (hero, results, finale, most collage tiles), 3:4 and 5:4 for collage variety, 16:9 for the steps frame.
- **Arrow:** a chevron drawn from two 1.5px borders on an 8px square, rotated 45deg. In the finale it scales with the type (0.28em square, 0.07em stroke).
- **Focus:** a solid 2px outline in `--accent`, offset 4px (3px on the results arrows, 12px on the finale action, -4px inside service rows).
- **Progression line:** 2px wide, `--rule` track, salmon fill scaled by scroll; 16px round nodes, an inset 2px ring until reached, then filled salmon.
- **Shadows:** none, except the liquid nav's depth and specular rim.

## 6. Motion

| Token | Value |
|---|---|
| `--ease` | cubic-bezier(0.22, 1, 0.36, 1) (a fast-out ease) |
| `--dur-2` | 420ms (CTA fill, arrow nudge) |
| `--nav-ease` | the same curve |

Durations in use: 200 to 260ms photo swaps in a frame, 300 to 380ms colour and text changes, 400ms node fill, 450ms the nav CTA fill, 520ms the service sweep, 560ms the service strip opening, 600ms the page tone, 720ms (80ms delay) the service photo wipe.

**The rules the code follows:**

- Transform, opacity and clip-path only. Colour changes are the only other transitions.
- **Hard cuts between photos in the hero, never dissolves.** Each photo owns a slice of the act's pin progress (`from` 0, 0.2, 0.34, 0.46).
- **The hero act:** 4 screens tall (`data-span="4"`), pinned stage, `--ramp-vh: 20`. The resting frame is on screen at load. The room opens out of the frame from progress 0.56 to 0.74 (a clip-path from the frame's own insets). The room line enters 0.74 to 1. The nav flips to light ink once progress passes 0.64.
- **Beats** rise 28px and fade in (`.beat`, driven by `--k` and `--o` from the kit).
- **Reveals:** the service photo wipes in left to right (clip-path), the service row's dark sweep grows from the left, the steps line fills top-down with scroll.
- **One living element per section, paused off screen.** The finale frame steps to the next client every 2400ms only while 30% of it is visible; hovering the action steps it immediately.
- **Reduced motion:** the kit adds `.is-reduced`, and the hero drops its pin, the room and the room line. The resting frame is the designed still. The finale stops cycling. The nav CTA loses its fill transition.
- **Reduced transparency:** the nav becomes a solid bar (`--nav-solid`).

## 7. Components

Every component below exists in the shipped code. States are listed as the CSS defines them.

### CTA pill (`.jd-cta`, `.hero-cta`)

"Find Your Fit" plus a chevron. 48px tall, padding 0 22 / 0 24, radius 999, Manrope 600 15px.

| State | Look |
|---|---|
| Rest | salmon-400 fill, salmon-950 label |
| Hover | cyan-400 fill, cyan-950 label, the chevron nudges 3px right |
| Focus | 2px salmon outline, offset 4px |
| Reduced motion | same states, no transition needed |

One filled pill per screen. It always links into the Find Your Fit flow (`FindYourFitLink`).

### Text link (`.jd-link`)

Inherits colour, 1px underline as a bottom border, 2px below. Hover: cyan-400 on dark, cyan-700 on the room. Focus: 2px salmon outline, offset 4px.

### Framed photo (`Framed.jsx`, `.jd-framed`)

A real photo, graded black and white (`filter: grayscale(1) contrast(1.08)`), `object-fit: cover`, on `#000`, with four corner marks. The caller sets the aspect ratio and `object-position` (CMS focus points come through `framedImageStyle`). Every photo of a person on Home goes through it. Inside a cycling frame, only the active shot shows its marks.

### Nav (`Nav.jsx`, `nav-glass.css`)

Two treatments, switched by `?nav=frosted` (default) or `?nav=liquid` and kept in sessionStorage:

- **Frosted:** a docked full-width bar. Tint `rgba(12,14,16,0.7)` with a top sheen, `blur(18px) saturate(170%)`, a 1px bottom edge.
- **Liquid:** a floating 60px capsule (56px on phones), max 1200px wide, radius 999, `blur(14px) saturate(180%)`, a specular rim (bright top-left and bottom-right), a depth shadow. In Chromium it refracts what is behind it through an SVG displacement filter; Safari and Firefox get the same capsule as frosted glass.

Shared parts and states:

| Part | Dark (default) | Over the room (`html.nav-on-light`) |
|---|---|---|
| Glass tint | rgba(12,14,16,0.7) | rgba(236,245,248,0.72) |
| Link ink | #eef3f4, Manrope 500 14px | #0f191e |
| Link hover | #8ae6f0 text, #16c9dd underline | #053f46 text, #0b8a99 underline |
| Active link | #fa8072 text and underline | #0f191e text, #b64a39 underline |
| Focus | 2px #fa8072, offset 6px | 2px #9c3b2b |
| CTA at rest | glass bead, inset 1px ring, salmon dot (frosted) or salmon arrow ring (liquid) | same, salmon-700 mark |
| CTA hover / focus | a salmon fill grows from the mark (circle clip, 450ms), salmon-950 label | same |
| Open menu | 0.9 tint sheet, 48px rows at 17px | 0.92 ice sheet |

The nav CTA stays glass at rest because the hero already carries the one filled button on the first screen. Both tints hold 4.5:1 over pure white or pure black.

### FAQ index (`HomeFaq.jsx`)

Desktop: a question index (7fr) beside a sticky answer pane (5fr). Questions are `role="tab"` buttons in Funnel Display at clamp(22px, 2vw, 30px), ink-2 at rest. Hover: ink. Selected: ink, a 22px salmon bar draws in from the left and the text slides 36px right. Arrow Up and Down move between questions. Focus: 2px salmon outline. The pane shows the question at `--text-h3`, the answer in ink-2 (46ch), then "Something else? Find Your Fit and Jake will answer it on the call." Phones (760px and below): native `details`, a salmon "+" that turns cyan when open. No numbering. Wording comes from the CMS.

### Service rows (`HomeServices.jsx`)

Four rows divided by hairlines, ordered everyday first: Online Coaching, Personal Training, Posing, Competition Preparation. Each name is Funnel Display at clamp(44px, 7.4vw, 108px), with a short note on the right ("Anywhere", "In person, Thebarton", "By application"). One row is open at a time.

| State | Look |
|---|---|
| Rest | name in ink-2, note in ink, strip closed |
| Open (hover with a mouse, focus, or first tap) | a graphite-900 sweep grows from the left, the name turns ink, the note turns salmon, the strip opens (560ms) and the framed photo wipes in from the left beside one plain line |
| Focus | 2px salmon outline inset 4px |
| Second tap / click on an open row | goes to the service page |

No prices on Home.

### Steps progression line (`HomeSteps.jsx`)

A pinned statement column (headline, one line, CTA, a 16:9 frame that follows the step in reach) beside an ordered list of four steps down a vertical line. The line fills salmon with scroll (`--prog`), each node fills when its step crosses 55% of the viewport, and the step title turns from ink-2 to ink. The frame swaps photos with a 260ms fade. The steps: Find Your Fit, A free 15-minute call, Your plan, Check-ins with Jake.

### Results strip (`HomeResults.jsx`)

On the room. A 4fr head (headline with one salmon-700 word, a line, round arrow buttons, a link to every client's story) beside a horizontal snap strip of framed 4:5 photos, every second one dropped 72px. Each figure: a name in Funnel Display 24px and a short result in 13px ink-2. Arrow buttons: 48px circles with an inset hairline; hover fills salmon with salmon-950 ink; focus is 2px salmon-700. The strip scrolls by touch, trackpad, arrows or keyboard (it is focusable). Everyday clients lead, competitors follow (`pickResults`).

### Finale (`HomeFinale.jsx`)

Replaces the footer on Home. Top row: the JD logo (44px tall), one lead line at `--text-h3` ("Tell us what you want to change. The first call is free, takes 15 minutes, and Jake will tell you how he'd coach it."), footer links in 13px ink-2 (hover cyan). Centre: "Find your [frame] fit" as one link at clamp(64px, 10vw, 156px), the frame cycling everyday clients, "fit" and its chevron in salmon (hover and focus cyan, the chevron nudges). Bottom: "In your corner." fitted edge to edge in graphite-700 with a salmon period, then the disclosure and legal line in 12px.

### Also in the system

- **Hero act** (`HomeHero.jsx`): flanking words, the frame, the sub and CTA, the room.
- **The stage** (`HomeStage.jsx`): half-bleed B&W silhouette with a 12px caption, beside the stage headline, two path links in Funnel Display (hover and focus salmon, indent 10px) with Manrope notes, and one real client quote.
- **Jake** (`HomeJake.jsx`): a display-size statement in Jake's voice beside two short paragraphs and a meta line, then a scattered 12-column collage of six framed tiles that open in a lightbox.

## 8. Photo treatment

- **Real photos only** of Jake and his clients. AI imagery is allowed only for places, light and textures, never a person, never presented as a real named venue.
- **One grade on every photo:** `grayscale(1) contrast(1.08)`. It unifies phone selfies and stage shots and keeps sashes, tans and logos quiet.
- **Always framed:** an inset frame with corner marks, never a full-bleed person, except the stage silhouette (a half-bleed figure with no face, chosen because it carries no sponsor logos).
- **Crop to faces and connection.** Hero photos zoom 1.25 to 1.8x from a focus point so the frame shows Jake and the client, not the backdrop. Results tiles scale 1.16 from the top to crop burnt-in captions.
- **Captions are short and specific:** "Rachel, with Jake.", "Ethan and Jake, going over his posing.", "Two clients, one coach." 12 to 13px, ink-2.
- **Disclosure** in the finale: "Photos of Jake and his clients are real."
- Alt text names the people and the moment: "Jake Dedert laughing with his client Rachel after her Ms Wellness win".

## 9. Voice and copy

- **"We" when Team JD speaks, "I" when Jake speaks.** The hero, results, steps, services, stage and FAQ are "we" and name Jake in the third person. The Jake section is "I".
- **Plain, warm, specific.** Say what happens, who does it and where. "You talk to Jake, not a salesperson." "In person with Jake Dedert at a private studio in Thebarton, or from anywhere through our coaching app."
- **Answer the fear of being judged** without naming it as a fear: "Nobody is judging the starting point." "You don't need to be fit to start."
- **Everyday first, the stage second:** "We coach people who will never step on a stage, and people who will."
- **Outcomes as shapes, feelings or abilities, never a number:** "lose fat, get stronger or feel better in their own skin".
- **The one action is "Find Your Fit"** on every CTA, in title case. In running text it can read "Find your fit".
- **Mechanics:** no em dashes, no tracked all-caps, no numbered "01" labels, curly apostrophes in code (`&rsquo;`). Sentence case for every headline.
- **Banned:** stock words (journey, crafted, elevate, seamless, artisan, curated, unleash, leverage, robust, unlock, delve), "Less X. More Y. Real Results.", "Results" as the payoff word, "specialists", "structure", "guesswork", "Free Discovery Call", programme names as headlines, invented figures ("100+ clients"). Confirmed claims only: ICN 2017 SA Titles, Overall Men's Physique; three athletes to ICN Nationals in 2025.
- **Copy found breaking the rules on the built page (26 Nov):** one CMS FAQ answer ("Who is Team JD coaching for?") contains an em dash. It is CMS content, so fix it in the dashboard.

## 10. Patterns

- **Alternate the tone, with meaning.** Home runs: hero dark, opens to the room, results light, steps dark, Jake light, services dark, stage dark, FAQ dark, finale dark. A light section is a room you step into; the stage and the close are the lights going down.
- **No two adjacent sections share a skeleton.** Results is a head plus a strip, steps a pinned column plus a line, Jake a statement plus a collage, services full-width rows, stage a half-bleed split, FAQ an index plus a pane.
- **Unequal two-column compositions,** never centred stacks, except the room line, which is centred because it fills the opened room.
- **Lists divided by hairlines,** never cards. Rows, indexes and paths are open lists with a rule above and below.
- **The frame recurs:** hero, results, steps, services, Jake, finale. Any new photo uses `Framed`.
- **One filled salmon pill per screen.** Secondary actions are text links or the display-size path links.
- **CMS-driven where Jake edits:** services, results, FAQs and the photo slots (`data-cms-section`). Headlines are code.

## 11. Anti-patterns

- A second accent beyond salmon and cyan, or cyan used as a CTA fill at rest.
- Salmon or cyan at brand value as text on the room.
- Cards, icon tiles, feature grids, bordered boxes, rounded corners other than pills.
- Gradients, glows or shadows on content.
- A full-bleed photo of a person. See the source map for photo treatment.
- Dissolves or morphs between photos in a frame.
- Italic emphasis, bold display type, condensed all-caps on black (the local competitors' look).
- Eyebrow labels, numbered markers, a headline-paragraph-button stack repeated in every section.
- Every section the same height and padding, or one background for the whole page.
- Leading with competition: sashes, bikinis or medals as the first impression.
- Prices before the first conversation (prices live on service pages).
- Stock photos, line icons, a generated person.
- The AI-tell blacklist in web-kit `references/craft/quality-bar.md` applies in full.

## 12. How to check a new page

```bash
cd site && npm run build
```

Then, from site/ with the verified sandbox server running and Playwright from `~/.cache/web-kit-tools`:

```bash
# From site/ with PREVIEW_URL set to the verified running build
node ~/Github/agent-skills-legacy/skills/design/web-kit/scripts/brand-check.mjs --brand .claude/skills/teamjd-brand/brand.json --url "$PREVIEW_URL"
```

Home scored 7/7 on 26 November 2026 with both nav treatments.
