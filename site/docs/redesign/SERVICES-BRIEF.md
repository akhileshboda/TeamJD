# SERVICES BRIEF: four ways to work with Jake

Kickoff pack per `PAGE-PLAYBOOK.md`, 2026-11-27. **Built 2026-11-27 (see SERVICES-DONE.md).** **Approval A:** Akhil locked opening H with Jake as the athlete (`explore/services-direction/services-locked-H.png`). The act list below stands, since he raised no change to it. Next is act 1 with its motion (Approval B).

## The page's job (`SITE-DIRECTION.md`)
- **The visitor's question:** "Which way of working with Jake is me, what's it like, and what does it cost?"
- **They should leave able to:**
  - picture themselves doing it;
  - know what they get;
  - know the price, and how it starts.
- **Shape:** each service is a short story with its own photos, and the facts sit underneath it. Each story ends with its action.
- **Mood:** practical warmth.
- **The one action:** Find Your Fit, plus each service's own booking link, which the CMS already holds.

## Act list (four acts, one per service, in the site's arc: everyday first, the stage last)

| Act | Tone | It shows | Content from | Photos |
|---|---|---|---|---|
| 1 Personal training | light | The page's h1 and the way into all four, then a session at Form First, Thebarton: who it's for, what's included, $85 solo, how to book | CMS `services` (tagline, who_its_for, includes, pricing, venue, cta) | `form-first-thebarton-strength-space` (repeats Home and the PT page, flagged) |
| 2 Online coaching | light, dimmer | Coaching from anywhere: weekly check-ins and feedback, who it's for, what's included, how it starts | CMS `services` | `instagram-everyday-client-wins-09-v2` (unused: a client's own progress selfie, "4kgs down AND muscle gain") |
| 3 Posing | dark | One-to-one posing: mandatory poses, transitions, the federations, the price, the booking link | CMS `services` (includes, federations, pricing) | unused stage posing photos: `sezthebezt-2026-10-08-01`, `gabidollarfit-2026-10-07-03` |
| 4 Competition preparation | darkest, stage | Show day: readiness first, the timeline, what's included, apply | CMS `services` (expectations, facts, application) | unused: `teamjd-2025-06-28-04` (Nationals podium), `teamjd-2025-09-25-02` |

- **Signature:** the lights go down. Each act sits a step darker than the one before, from the ice room to the stage, so scrolling the page walks the path from a first session to show day. No other page does this. About splits dark and light; Home opens a frame into a room.
- **CMS:** every fact comes from the `services` collection, and every photo is a photo spot. The existing `services.<slug>.*` spots are reused where they fit, plus one new spot per act. Headlines stay in code.
- **The detail pages** (`/services/<slug>`) stay as they are for now. Each act links to its own page.

## Photo check (`tools/photos.mjs`)
- **Stock, not Jake:** most of the current service photos are stock images of other people (`service-personal-training`, `-training-2`, `-personal-training-2`, `service-online-coaching`, `service-posing`, and `jake-hero`, which isn't Jake). This page won't use any of them.
- **Real, but repeated:** the Form First venue photos, which Home and the PT page already use.
- **Real and unused:** client stage photos from ICN SA and Nationals, and one everyday check-in selfie.
- **Missing entirely:** a real session at Form First, a real online check-in, and Jake coaching posing.

## Questions for Jake (send now)
1. **Three photos:** you coaching a client at Form First; a check-in screen from your app (with the client's okay); you coaching someone's posing.
2. **Online coaching and comp prep prices:** both show "consultation". Can the page give a "from" price?
3. **The comp prep application link is a placeholder:** `typeform.com/to/REPLACE-WITH-COMP-PREP-FORM-ID`. What's the real form?
4. **Your own words:** one line each on what a first PT session, a first online week, and a first posing session actually look like.

## Round 1 rejected (2026-11-27)
Akhil rejected A, B and C. The likely reasons:
- All three were a menu of four: an index, four columns, a path. They showed the choice, not what doing a service feels like.
- Home already lists the four.
- "Four ways in." could be anyone's headline.

The approach failed, not the craft.

**Criteria for round 2:**
- The opening puts you inside one service: its room, its facts, Jake's voice.
- No row or grid of four equal items.
- Nothing Home already shows.

## Round 2 rejected too (2026-11-27): fit check redone
Akhil called D, E and F "absolutely terrible". That's two rejections on one approach (generated frames), so the approach changes, per `START.md` §3.
- **What the page must show:** what each service feels like, meaning real people doing it.
- **What generated frames gave:** template layouts around an empty gym, or invented stand-ins. Clients can never be AI-generated, so the generator can't show the real people.
- **Departure for round 3:** HTML comps in the site's real type and colours, using only real photos of real clients (cut out where needed). No generated imagery.

## Locked: H with Jake (Approval A)
- **The opening:** dark graphite under a soft light. Jake as an athlete, cut out from his real 2019 studio portrait (`gallery-social-facebook-studio-portrait-2019`, cut with `tools/cut.swift` and `cutclean.py`). The headline "From your first session to show day." sits on the left. The Form First floor is small where the path starts, then one sentence naming the four services, then Find Your Fit.
- **Photo flags:**
  - The studio portrait is only 719×879, so it shows at about 1:1 and is soft on retina screens.
  - It already appears in Home's Jake collage and on Contact. Akhil asked for Jake as the athlete, and this is his only real athlete photo with his face clear.
  - A shoot, or approval of an AI portrait like About's, would replace it.
- **How it sets up the page:** the opening is the far end of the path (the stage, Jake), so the four acts then walk it from the start: Form First, online, posing, show day. The "lights go down" signature holds: the acts open light and get darker toward show day.

## Opening options, round 3: real comps (`explore/services-direction/services-openings-3.jpg`, `comps.html`)
Built in the site's real type and colours, using only real photos of real people: a real stage photo cut out with `tools/cut.swift` and `cutclean.py`. Nothing is generated.
- **G:** the path as a scattered collage: the Form First floor, a client's check-in selfie, Gabi on stage, the Nationals podium. Each carries its CMS fact.
- **H (recommended):** the stage as the hero, with Rachel cut out on graphite under a soft light. The Form First floor sits small where the path starts. The four services are one sentence, not a menu.
- **I:** the two ends in the light: an everyday check-in and Rachel on stage.

Rachel's photo is playful (tongue out). Any unused stage photo of a single athlete can replace it.

## Opening frame options, round 2 (`explore/services-direction/services-openings-2.jpg`)
Each one opens inside personal training, on the real Form First photo, with its facts.
- **D:** the room itself, with the headline over it. The most immersive. Online coaching has no real photo to fill a screen the same way.
- **E (recommended):** one huge word at the edge that changes with each act: "In person." then "Online." then "On stage." then "Show day." It works even where the photos are weak, and no other page does it.
- **F:** price first. Honest, but online coaching and comp prep have no price to show.

"One hour" in D and F is unverified: the CMS only says "Solo sessions, $85".

## Opening frame options, round 1 (rejected)
Free Nano Banana stills, styled from screenshots of the built Home, in `explore/services-direction/`:
- **A:** an index of the four, beside a Form First photo.
- **B:** four photo "doors", dimming from left to right.
- **C:** one gradient room with four stops on a path.
