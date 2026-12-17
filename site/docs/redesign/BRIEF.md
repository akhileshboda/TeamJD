# BRIEF: Team JD, physique and body-composition coaching with Jake Dedert, Adelaide and online

See the [design source map](../design-system/SOURCES.md) for current authority, exceptions and historical conflicts before using these details.

Historical kickoff and status (real client launch). Built inside the existing React app (`site/client`), not the kit starter. Copy in this file ships verbatim once the concept is approved. Status: concept 2 "In your corner" approved 2026-11-26. Hero still locked with Funnel Display 2026-11-26. Motion proof approved 2026-11-26. The body plan below is historical. Check the current Home route and live delivery task before assuming any section is missing.

## 1. Business and the one action

Jake Dedert coaches people through body-composition change, in person at a private studio in Thebarton (Adelaide) and online, and he takes natural competitors to the stage. Four services: Online Coaching (consult), Personal Training ($85, or $75 each for two), Posing ($120), Competition Preparation (application).

**The problem the page has to solve, in Jake's words** (requirements interview, 14 July 2025): "Right now people assume I only coach bodybuilders, but I get general population clients too. A proper site would help clarify that, make it obvious I coach both." He also wants to reach people "who wouldn't normally find me on social media or in bodybuilding circles", and to stand apart from "people selling 12-week packages via Instagram".

**Audience, settled with Akhil 2026-11-26:** anyone who wants to change their body composition. Women aged about 25–49 came out of the interview as a key segment, not the only one. `docs/case-study.md` §1 overstates the women-only angle; fix that line separately. Comp prep is the second path, never the first impression.

**The one action:** **Find Your Fit.** This label goes on every CTA. **Where it happens:** the existing Find Your Fit flow (`FindYourFitLink` → `ServiceFinder`), which hands off to Typeform for prep and Calendly for everything else (`utils/bookingLinks.js`). No new form.

## 2. Assets and disclosure

**Branch:** a real business with its own photos, but with a gap where the growth audience should be. Inventory run 2026-11-26 over all 70 manifest assets and 70 media-library images (contact sheets in the session scratchpad).

| Group | What exists | Verdict |
|---|---|---|
| Jake, solo | Studio portrait 2019 (719×879), editorial 2022 (1080×720, has a repost watermark), posing 2019 (1200×1600), mirror selfies | **Not hero-capable.** Too small for full bleed at 1440, and from 2019–22: Jake looks different now (beard, cap). |
| Jake with clients | With Ethan (2400×3200), with Rachel, laughing (1365×1820), with others at ICN and IFBB backdrops (1440×1920) | **Body-capable, the warmest real material.** Every one is at a competition, which feeds the "only bodybuilders" assumption if it leads. |
| Stage results | About 45 competitor photos (1080×1440 typical): ICN backdrops, tans, bikinis, medals. A few strong B&W ones (`client-its-bmitch-*`, `client-rachelaccadia-2025-12-20-04` silhouette) | **Body-capable** for the comp-prep chapter. Busy backdrops; a monochrome grade unifies them. |
| Everyday results | About 10 transformations (Brooke 5 weeks, Krissy, Massimo, Shari, the client-wins set): phone selfies, many with captions burnt in | **Thin, and the most important gap.** Usable only cropped and inset, captions cropped out where possible. |
| Venue | Form First Studio, three official photos (1200×800, permission on file) | Body-capable when framed inset. Too small for full bleed. |
| Brand | JD mark and wordmark (cyan, salmon hover variant), federation logos | Keep the mark. Drop salmon (second accent). |
| On the live site now, to remove | Stock photos (`about-service-online-coaching`, `service-personal-training*`, `service-training-2`), the dark back-silhouette hero bg, line-icon set | Off-brand and generic. None carry over. |

**Disclosure, decided with Akhil:** Jake and clients appear only in real photos. AI is used only for places, light and textures, never a person, and never presented as a real named venue. Footer line: "Photos of Jake and his clients are real. Some background imagery is generated."

**Recommendation that follows from the inventory:** book a half-day shoot at Form First of Jake coaching two or three everyday clients (shot list in §14). It is the only way the hero can show the growth audience truthfully. The concept below is built so the shoot's photos slot into the hero frame later without a redesign.

## 3. Audience and research

Full pass with sources: `research.md` (Mumsnet, Trustpilot and competitor pages; Reddit and Google reviews couldn't be read, see the gaps note there). Spot-check any quote against its URL before it ships.

- **Pain:** "it is so hard to know what to follow and believe where fitness is concerned" (Mumsnet M3); "I lost weight only to feel exhausted, lose muscle, and gain it all back" (Trustpilot T1).
- **Outcome**, said as a shape, feeling or ability, never a number: "I want to be fit and healthy for our daughters" (M2); "Completely transformed my body but also my mentality" (T1).
- **Objection, the big one:** being judged. "so nervous and self conscious that I'll be judged for being this weight" (M2); "I absolutely didn't want a sergeant major type, bellowing in my face" (M1); "I felt a bit like PT where for uber fit wanting to run marathons kind of people" (M2). Then cost ("SO expensive", M4) and thin online contact ("no video check ins, just daily messages", M3).
- **Competitors:** Peake Performance / Peake Girls (Adelaide): "Less Guesswork. More Structure. Better Results." / "Less Confusion. More Confidence. Real Results.", CTA "Book Your Free Discovery Call". Hold Your Own: "COMP PREP, TRAINING & NUTRITION SPECIALISTS". OneCoach: "Body Recomposition / 12 weeks", CTA "Enquire Now".
- **Clichés we won't use:** the "Less X. More Y. Real Results." triplet; "Results" as the payoff word; "Free Discovery Call" as the only CTA; "specialists", "structure", "guesswork"; a programme name as the headline; **all-caps condensed type on black** (Peake's look, so the display face is sentence case on a light ground).
- **Jake, confirmed publicly:** ICN 2017 Adelaide Classic, 2nd Men's Physique Tall; ICN 2017 SA Titles, 1st Open Class 2 and Overall Men's Physique. Nothing else confirmed: ask Jake before "All Major Federations" or "100+ Clients Transformed" go on the page.
- **Is the subject a person?** Yes. The hero names Jake in the first line under the headline.

## 4. The claim line

> In your corner: Jake is on your side through the whole change, whether that ends on a stage or just in feeling strong.

It answers the biggest objection (being judged, the "sergeant major") with the relationship, and Jake's own complaint (people think he only coaches bodybuilders) with the line "Most people just want to feel strong." The stage photos are kept, but they read as moments of someone being backed, not as the product.

## 5. Direction

- **Benchmarks:** **Lusion** (an inset frame with crosshair marks that opens on scroll, a one-family headline at about 144px, a white-to-dark register change down the page) and **Lando Norris** (an athlete's personal brand: a portrait as the anchor, a scattered collage at varied sizes, the finale as a signature). Taken: proportions, the frame move, the collage rhythm, the signature finale. Not taken: palettes, faces, 3D.
- **Material world, one sentence:** a black-and-white print pinned to pale studio concrete: the stage photo is the dark, the page is the daylight, and the frame opening is the lights going down.
- **Register plan:** light concrete hero with the B&W print inset. The frame grows on scroll until the photo's own black stage background becomes the page (light to dark, framed to full bleed), and the competition and relationship moments play in the dark. Then light for everyday results and how it works, dark for services, light for questions, dark finale.
- **Photo treatment:** one monochrome grade across all real photos on the page, to unify phone selfies and stage shots. Cyan is used only on the CTA, focus and one or two moments.
- **Checklist and blacklist:** scored after build, with frame numbers (§17).

## 6. Technique, and why

**Technique:** `footage`, used lightly: a still plate plus an idle loop for the hero. The inset frame holds real photos. **Why:** the hero should be a real place breathing, not a generated person. A world-3d scene would add GPU cost and a trope (marble statue) without telling the audience anything true. **Recipe:** idle-loop plate (daylight moving across a studio floor), then a join to real photographs in the frame.

## 7. Concepts considered (Approval 1)

1. **Daylight → Stage (recommended).**
   - *What the visitor sees:* a pale, daylit studio plate (generated, unnamed, disclosed) with slow light moving across the floor. Jake's name is set edge to edge at the base (composition A). As the visitor scrolls, an inset frame with crosshair marks rises out of the plate holding real everyday results, one hard cut per beat with no morphs. Then the frame opens to full bleed on the clearest transformation. Later the page "turns the lights down" into the competition chapter: dark tone, spotlight, real stage photos in B&W.
   - *Resting frame:* daylight plate, the wordmark at the base, one line of promise, Find Your Fit.
   - *Why:* it answers "only bodybuilders" with everyday change first and keeps the stage as proof of the standard. The light-to-dark change is the signature and carries meaning. Shoot photos drop straight into the frame later.
   - *Risk and cost:* the everyday photos are phone-grade, so the frame stays inset (never full bleed) until the shoot. Flow: the plate stills are free; one idle-loop clip is roughly 25–50 credits (cap asked before any spend). Fine on phones: a 9:16 plate plus an image sequence.
2. **In your corner.**
   - *What the visitor sees:* a centred inset portrait of Jake laughing with a client (real, B&W), flanked by huge type (composition D). Scrolling steps through three or four real Jake-with-client moments before opening to full bleed.
   - *Why:* the most personal option, and every asset already exists.
   - *Risk:* every usable photo is at a competition (sashes, bikinis, medals). Crops and the B&W grade soften that, but the first impression still says "bodybuilding coach", which is the assumption the page exists to break. No credits needed.
3. **Shoot first.**
   - *What the visitor sees:* real footage of Jake coaching an everyday client at Form First, scroll-scrubbed (a cue, a rep, a laugh).
   - *Why:* the strongest and most truthful hero for the growth audience.
   - *Risk:* the hero waits on Jake's availability (asset supply has been slow for a year). Best treated as the upgrade path for concept 1, not the plan.

**Chosen:** 2, "In your corner", by Akhil on 2026-11-26. Risk carried: every hero photo is from a competition. The mitigations are a tight crop to faces, the B&W grade, the sub line naming everyday goals first, and everyday results as the first section after the hero.

## 8. The story: acts and beats

**Hero still (proposed for Approval 2):** composition D (subject flanked by copy). Comp: `explore/hero.html`.

- Left flank, display: "In your"
- Frame: Jake laughing with Rachel (`jake-with-rachelaccadia-2025-12-20-01`), B&W, cropped tight to the faces, 4:5 inset with corner marks.
- Right flank, display: "corner."
- Sub (text face): "**Jake Dedert** coaches people who want to change how they look and feel, in Adelaide or online. He'll take you to the stage if you want it. Most people just want to feel strong."
- CTA: "Find Your Fit"
- Caption (tiny, bottom left): "Rachel, Ms Wellness 2025, with Jake."
- Accessible headline: one visually hidden `h1` "In your corner."; the split display words are `aria-hidden`.
- Phone: headline stacked on two lines above the frame, frame full width at 4:5, sub and CTA below.

**Act 1 motion (for Approval 3, after the still locks):** `data-stage="none"` act with an image sequence, `data-span` about 3.4. Beats: (1) the resting frame; (2) the frame cuts, hard and once per beat, to Jake coaching Ethan's posing backstage, then a backstage celebration selfie with a client, then Jake with two clients smiling (all real, all B&W); (3) the frame scales up until its black fills the viewport and the page tone flips to dark; one line lands in the dark: "Every client gets the same coach. The stage is optional." Copy for beats 2–3 is locked at the motion step.

## 9. Body sections (plan, skeletons from the kit library)

Order and skeletons, with no two adjacent alike and tones alternating:

1. **Everyday results:** scattered collage at varied sizes (Lando), light tone. Real, CMS `featured` results filtered to everyday categories, with one quote. `data-cms-section="results"`.
2. **What working with Jake looks like:** steps (Find Your Fit → consult → your plan → weekly check-ins), word-spread type, light tone.
3. **Services:** index list, huge thin type rows with each service's CMS hero photo revealed on hover or focus, no price on Home (prices go last, on each service's own page). `data-cms-section="services"`.
4. **The stage (lights down):** full-bleed B&W stage photography, dark tone, the comp-prep path and the posing link.
5. **Jake:** split with a framed portrait (the shoot replaces the interim with-client crop) and a stacked statement in his voice.
6. **Questions:** FAQ as a designed composition (question index plus answer pane on desktop, native `details` on phones), CMS-driven. `data-cms-section="faqs"`.
7. **Finale:** the JD mark and wordmark at image scale, Find Your Fit inside it, the footer folded in, the disclosure line.

## 10. Signature element

**The print that becomes the room:** the inset B&W frame whose black grows to swallow the light page, turning the page dark. The same corner marks come back to frame every real photo below. **Removal test:** without it, the hero is a photo next to a headline, and the register change has no cause. Passes.

## 11. The one interaction

Find Your Fit as the performed interaction: a two-question picker inline on Home ("What do you want to change?" / "In person or online?") that lights up the matching service row and hands off to the existing flow. Decided at the build step against the existing `ServiceFinder` component; reduced motion shows the plain list.

## 12. Palette and type

Final hex values come from the approved plate. Starting point: `--bg` a warm pale concrete (not `#fff`), `--ink` graphite (not `#000`), dark tone graphite to near-black with a slight warm cast, `--accent` cyan `#16c9dd` from the JD mark (the only accent). Comp values: `--bg` #ebe9e4 (pale concrete), `--ink` #1d1e1f, `--ink-2` #5c5d5f, `--accent` #16c9dd on `--accent-ink` #06282c, dark tone to be sampled from the photos' blacks. Text face: Manrope (OFL, already self-hosted). **Display candidates (all SIL OFL, self-hosted in production):** Funnel Display 400 (recommended: warm and a little odd in the r and y, sentence case, nothing like the local condensed-caps look); Archivo expanded (wdth 112) 300 (calm, wide, the most classic); Bricolage Grotesque condensed 400 (punchy, but closest to the condensed look the competitors own). Display 126px at 1440 in the comp; text 17px.

## 13. Defaults justification

**Palette changes, Akhil 2026-11-26.** Third change: "The stage is optional." on the light room is cyan, deepened to `#0b8a99` (3.56:1 on the room; brand cyan is 1.75:1 there). Second change: salmon is now the **primary** accent (CTAs, focus, highlights) and cyan the **secondary** (hover states); sky blue stays the tint. First change: keep Jake's dark theme with cyan and sky blue (the comp's light concrete inverted to dark graphite), and add salmon `#fa8072` as a secondary accent. Salmon is the hover colour of Jake's own logo. The quality bar asks for one accent; this second one is the client's brand, used only for hover states and one line on the light room (deepened to `#b64a39` for contrast there). Cyan stays the CTA colour. The one light register is the pale sky-blue room the hero frame opens into.


Cyan on dark is on the direction file's avoid list ("pure black with cyan neon glows"). Here cyan is the JD mark's own colour and appears only in rare doses with no glow, and the page's main register is light, not dark.

## 14. Credit cap and ledger

Proposed cap: **60 Flow credits** (one idle-loop clip with one retry; the plate stills are free at `max_credits: 0`). Not spent until Akhil approves the cap. Ledger: `site/docs/redesign/media/ledger.md`.

Shoot shot list (for Jake, if approved): Jake cueing a lift with a client mid-rep (wide and tight); a check-in on a phone or laptop with the client's face out of shot; Jake laughing between sets; hands on a barbell or chalk (detail); Jake alone, standing, natural light, three-quarter and straight to camera, at least 4000 px, landscape and portrait.

## 15. Approvals

1. Concept: approved 2026-11-26, concept 2 "In your corner".
2. Hero still lock: approved 2026-11-26, `explore/hero.html`, display face Funnel Display.
3. Motion proof: approved 2026-11-26 ("act 1 is solid"), with salmon promoted to the primary accent.
4. Ship (staging, then production): pending.

## 16. Copy gate

Built page: zero em dashes, zero stock words, `copy-gate.mjs` green on `dist/`, verifier green, before anyone sees it.

## 17. Locked designs and score

Hero still (Approval 2, 2026-11-26): `explore/hero.html` at `?face=funnel`. Composition D, frame 25vw/max 360px at 4:5, display 126px at 1440, gap 88px. Faces considered: Funnel Display, Archivo expanded, Bricolage condensed. Picked: Funnel Display, because it is warm and sentence case and has nothing in common with the local condensed-caps look.
