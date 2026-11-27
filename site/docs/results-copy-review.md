# Results copy review

Proposed rewrites for the 25 public results in `data/cms.json` → `collections.results` (from each record's `draft`). Hidden results 2, 3, 5 and 6 are left out.

Nothing here is applied yet. Mark changes, cross out anything you don't want, and a later migration will apply the approved text only where the live text still matches the current text below.

How to read it:

- `<br><br>` in a summary means a blank line, so a new paragraph.
- Facts come only from each record's current caption, headline, summary, alt text and testimonial. Where a record says very little, the rewrite stays short.
- "Notes" lists anything Akhil should check before approving.

## Tags

The public search matches on `caption`, `alt`, `category` and `tags`. It does not search `name` or `summary`. So tags are proposed to carry the words from the headline and summary that aren't already in the caption or alt (show names, divisions, placings, timelines).

Every result currently has `client result` and `team jd`. Every card on the page would match those, so they help nobody find anything. The proposals drop them. If anything else depends on those two tags, keep them and add the rest.

---

## 1 · Akhil took gold at ANB

| Field | Current | Proposed |
|---|---|---|
| caption | Akhil, gold at ANB | Akhil, ANB gold medal |
| name | Akhil took gold at ANB | Akhil won gold at ANB after a full prep with Jake |
| summary | Akhil did his full prep with Jake and came home from ANB with a gold medal. | Jake ran every part of Akhil's prep, from training changes week to week through to the stage details. Akhil came home from ANB with a gold medal. |
| tags | competition, client result, team jd, stage prep | competition, anb, gold, competition prep, stage prep |

Notes: Akhil's own result. "Training changes" and "stage details" come from his testimonial.

## 4 · Akhil's kneeling pose (hidden)

**Decision: hide this result.** It comes off the public Results page, so none of the rewrites below get applied. The public count drops to 24.

| Field | Current | Proposed |
|---|---|---|
| caption | Akhil, posing routine | Akhil, kneeling pose |
| name | Akhil's kneeling pose | Akhil's posing, built around his strengths |
| summary | Akhil worked on his posing routine with Jake. This is the kneeling pose from it. | This kneeling pose is from the routine Akhil built with Jake in posing coaching. The work was on showing his strengths in every pose. |
| tags | posing, client result, team jd | posing, posing coaching, kneeling pose, posing routine, stage presentation |

Notes: Akhil's own result. "Showing his strengths" is from his testimonial.

## ig-gabi · Gabi won the overall Ms Swimsuit title

| Field | Current | Proposed |
|---|---|---|
| caption | Gabi, Ms Swimsuit SA 2026 | Gabi, Ms Swimsuit overall 2026 |
| name | Gabi won the overall Ms Swimsuit title | Gabi won the Ms Swimsuit overall at ICN SA |
| summary | Gabi took the overall Ms Swimsuit title at ICN South Australia in 2026, then competed in a pro show at Nationals nine days later. | Gabi won the overall Ms Swimsuit title at ICN South Australia in 2026. Nine days later she was on stage again, in a pro show at Nationals. |
| tags | competition, client result, team jd, icn, bikini | competition, icn, icn south australia, swimsuit, ms swimsuit, overall, nationals, pro show |

Notes: `bikini` swapped for `swimsuit`, since her title and the alt text are both swimsuit. Keep `bikini` if it was there on purpose.

## ig-sarah · Sarah stepped on stage at ICN SA

| Field | Current | Proposed |
|---|---|---|
| caption | Sarah, ICN SA 2026 | Sarah, ICN SA and Nationals |
| name | Sarah stepped on stage at ICN SA | Sarah did two shows in eight days |
| summary | Sarah competed at ICN South Australia in 2026 and was back on stage at Nationals eight days later. | Sarah ticked every box behind the scenes to get to the stage. She competed at ICN South Australia in 2026, and eight days later she was on stage again at Nationals. |
| tags | competition, client result, team jd, icn, bikini | competition, icn, icn south australia, nationals, bikini, 2026 |

Notes: "Ticked every box behind the scenes" is from her testimonial.

## ig-ethan · Ethan's first season: four placings at ICN SA

| Field | Current | Proposed |
|---|---|---|
| caption | Ethan, ICN SA 2026 | Ethan, four placings at ICN SA |
| name | Ethan's first season: four placings at ICN SA | Ethan's first season: four placings at ICN SA |
| summary | Ethan prepped for 22 weeks. At ICN South Australia he won Men's Physique First Timer, came 2nd in Novice, 4th in Open and 3rd in Classic Physique. | Ethan prepped for 22 weeks, with the plan adapted around a chaotic schedule, peak week included.<br><br>At ICN South Australia he won Men's Physique First Timer, came 2nd in Novice, 4th in Open and 3rd in Classic Physique. |
| tags | competition, client result, team jd, icn, physique | competition, icn, icn south australia, men's physique, classic physique, first timer, novice, open, 22 weeks |

Notes: Headline stays. This is the model for the rest. The schedule detail is from his testimonial.

## ig-rachel · Rachel won the Wellness and Sports overalls

| Field | Current | Proposed |
|---|---|---|
| caption | Rachel, two overall titles | Rachel, Wellness and Sports overalls |
| name | Rachel won the Wellness and Sports overalls | Rachel won two overall titles at one show |
| summary | At the ICN South Australia state show Rachel won the overall titles in both Wellness and Sports. | Rachel won the overall title in Wellness and the overall title in Sports, both at the ICN South Australia state show. In her words, she was just doing her thing and having a blast. |
| tags | competition, client result, team jd, icn, wellness | competition, icn, icn south australia, state show, wellness, sports, overall |

## ig-ben · Ben on stage in men's physique

| Field | Current | Proposed |
|---|---|---|
| caption | Ben, men's physique | Ben, Men's Physique U23 winner |
| name | Ben on stage in men's physique | Ben won Men's Physique Under 23 at ICN SA |
| summary | In his 2026 season with Jake, Ben won Men's Physique Under 23 at ICN South Australia and placed 3rd in Classic Physique Open Class 2. | Ben's 2026 season with Jake gave him a win in Men's Physique Under 23 at ICN South Australia and 3rd place in Classic Physique Open Class 2. |
| tags | competition, client result, team jd, physique | competition, icn, icn south australia, men's physique, under 23, classic physique, open class, 2026 |

Notes: The current text doesn't say which show the Classic Physique 3rd was at, so the rewrite doesn't either.

## ig-nationals-2025 · Team JD at ICN Nationals 2025

| Field | Current | Proposed |
|---|---|---|
| caption | ICN Nationals 2025 | ICN Nationals 2025, three athletes |
| name | Team JD at ICN Nationals 2025 | Jake took three athletes to ICN Nationals in 2025 |
| summary | A Team JD athlete at ICN Nationals 2025. Jake took three athletes that year, and between them they won Open Class 1, a Bikini pro card and placings in Swimsuit and Bikini. | Jake took three athletes to ICN Nationals in 2025. Between them they won Open Class 1, earned a Bikini pro card and placed in Swimsuit and Bikini.<br><br>This is one of the three on the national stage. |
| tags | competition, client result, team jd, icn, nationals | competition, icn, icn nationals, nationals, open class, pro card, bikini, swimsuit, 2025 |

## ig-medal-2025 · Matt's first IFBB show

| Field | Current | Proposed |
|---|---|---|
| caption | Matt, IFBB Pro League | Matt, Open Middle Weight winner |
| name | Matt's first IFBB show | Matt won Open Middle Weight at his first IFBB show |
| summary | Matt competed as a natural at IFBB Pro League SA, his first IFBB show, and won Open Middle Weight with 3rd in True Novice. | IFBB Pro League SA was Matt's first IFBB show, and he competed as a natural. He won Open Middle Weight and came 3rd in True Novice. |
| tags | competition, client result, team jd, stage prep | competition, ifbb, ifbb pro league, natural, middle weight, true novice, first show, stage prep |

## ig-transform-67-55 · 12kg down while eating more

| Field | Current | Proposed |
|---|---|---|
| caption | 67kg to 55kg | 67kg to 55kg |
| name | 12kg down while eating more | 12kg down while eating more |
| summary | Before: 67kg on 1600 calories a day and yoga three times a week. After: 55kg on about 2150 calories a day with resistance training five times a week. | This client weighed 67kg, eating 1600 calories a day and doing yoga three times a week.<br><br>With Jake they moved to about 2150 calories a day and resistance training five times a week, and came down to 55kg. |
| tags | client result, team jd, transformation, fat loss | transformation, before and after, fat loss, weight loss, calories, resistance training, yoga, 12kg |

Notes: Caption and headline already work. The record doesn't name the client.

## ig-akhil · Akhil's before and after

| Field | Current | Proposed |
|---|---|---|
| caption | Akhil, before and after | Right mindset, right results |
| name | Akhil's before and after | Akhil, before coaching and after |
| summary | Akhil's starting point on the left, and where he got to with Jake on the right. | On the left, Akhil in his bedroom before he started with Jake. On the right, leaner and posing in the gym. |
| tags | client result, team jd, transformation | transformation, before and after, online coaching, mindset |

Notes: Akhil's own result. Caption set to "Right mindset, right results" as asked. Bedroom and gym details are from the alt text.

## ig-transform-day-75 · 4.7kg down in 75 days

| Field | Current | Proposed |
|---|---|---|
| caption | Day 1 to Day 75 | Day 1 to Day 75 |
| name | 4.7kg down in 75 days | 4.7kg down in 75 days |
| summary | Over 75 days this client lost 4.7kg (6.2kg in total with Jake), did at least 150 workouts, drank at least 300 litres of water and had no cheat meals or alcohol. | Seventy-five days of two workouts a day, four litres of water and no cheat meals or alcohol. They came out 4.7kg lighter, and 6.2kg down since starting with Jake. |
| tags | client result, team jd, transformation, fat loss, habits | transformation, fat loss, habits, 75 days, challenge, two workouts a day, water, no alcohol |

Notes: Summary is the suggested wording. The original said "at least" 150 workouts and "at least" 300 litres. The new version turns those into daily rates (two workouts, four litres) and drops "at least". Check that the daily rates match what the client actually did before approving.

## ig-transform-jan-june · Five months of cutting and shaping up

| Field | Current | Proposed |
|---|---|---|
| caption | January to June 2023 | January to June 2023 |
| name | Five months of cutting and shaping up | Five months of getting shredded, slowly |
| summary | January 2023 on the left, June 2023 on the right. The client's caption says they were getting shredded and shaping up slowly. | The same client in the same gym, January 2023 and June 2023. Their own caption: getting shredded and shaping up slowly. |
| tags | client result, team jd, transformation | transformation, before and after, cutting, shredded, 2023 |

## ig-brooke · Brooke after four weeks

| Field | Current | Proposed |
|---|---|---|
| caption | Brooke, 4 weeks in | Brooke, 4 weeks in |
| name | Brooke after four weeks | Brooke's first four weeks |
| summary | Brooke's starting photo and her four-week check-in, side by side. | Brooke's first photo next to her four-week check-in. |
| tags | client result, team jd, transformation | transformation, progress, 4 weeks, check-in, online coaching |

Notes: Little to go on, so it stays short.

## ig-alanah · Back to 120kg hip thrusts after a back injury

| Field | Current | Proposed |
|---|---|---|
| caption | Alanah, 120kg hip thrust | Alanah, 120kg hip thrust |
| name | Back to 120kg hip thrusts after a back injury | Alanah was back to 120kg hip thrusts five months after a back injury |
| summary | Five months after hurting her back, Alanah was hip thrusting 120kg again: nine reps on her top set. | Alanah hurt her back. Five months later she was hip thrusting 120kg again, for nine reps on her top set. |
| tags | client result, team jd, strength, injury, everyday | strength, injury, back injury, hip thrust, 120kg, top set, everyday |

## ig-krissy · 7 new personal bests

| Field | Current | Proposed |
|---|---|---|
| caption | Krissy, 7 new PBs | Krissy, 7 new PBs |
| name | 7 new personal bests | Krissy hit 7 new personal bests |
| summary | Krissy's training app showed 7 new personal bests. | Krissy's training app logged 7 new personal bests. |
| tags | client result, team jd, strength, everyday | strength, everyday, pb, personal best, training app |

Notes: Little to go on, so it stays short.

## ig-maxine · Maxine won the overall state title in her debut

| Field | Current | Proposed |
|---|---|---|
| caption | Maxine, Miss Bikini State Champion | Maxine, Miss Bikini State Champion |
| name | Maxine won the overall state title in her debut | Maxine won the overall state title in her debut |
| summary | Maxine's first time on a bodybuilding stage, at ICN South Australia in 2025, ended with the overall Miss Bikini State title. It qualified her for Nationals and the pro league. | At the very start, Maxine told Jake she'd do whatever it took to win that title.<br><br>Her first time on a bodybuilding stage, at ICN South Australia in 2025, ended with the overall Miss Bikini State title. It qualified her for Nationals and the pro league. |
| tags | client result, team jd, competition, bikini, icn | competition, icn, icn south australia, bikini, miss bikini, state champion, overall, debut, first show, 2025 |

Notes: Headline stays. This is the model for the other headlines. The opening line is from her testimonial.

## ig-jade · Jade won Bikini and her pro card at FMG Worlds

| Field | Current | Proposed |
|---|---|---|
| caption | Jade, FMG pro card | Jade, FMG pro card |
| name | Jade won Bikini and her pro card at FMG Worlds | Jade won Bikini and her pro card at FMG Worlds |
| summary | Jade won first place in Bikini at the FMG World Championships on the Gold Coast and was awarded her pro card. It was her second FMG show, two weeks after placing 3rd at FMG New Zealand. | Two weeks after placing 3rd at FMG New Zealand, Jade won Bikini at the FMG World Championships on the Gold Coast and was awarded her pro card. It was her second FMG show. |
| tags | client result, team jd, competition, bikini, pro card | competition, fmg, fmg worlds, world championships, gold coast, new zealand, bikini, pro card |

Notes: The headline already leads with the outcome, so the summary leads with the timeline.

## ig-gabriel · Gabriel won Bikini Novice Class 2

| Field | Current | Proposed |
|---|---|---|
| caption | Gabriel, Bikini Novice winner | Gabriel, three wins at ICN SA |
| name | Gabriel won Bikini Novice Class 2 | Gabriel won three classes at ICN SA |
| summary | At ICN South Australia Season B 2024, Gabriel won Bikini Novice Class 2, Bikini Open Class 2 and Swimsuit. | Gabriel won Bikini Novice Class 2, Bikini Open Class 2 and Swimsuit, all at ICN South Australia Season B 2024. |
| tags | client result, team jd, competition, bikini, icn | competition, icn, icn south australia, season b, bikini, novice, open class, swimsuit, 2024 |

Notes: The current headline names only one of the three wins.

## ig-sophie · Sophie placed 2nd in Wellness Open Class 1

| Field | Current | Proposed |
|---|---|---|
| caption | Sophie, Wellness Open 2nd | Sophie, Wellness Open 2nd |
| name | Sophie placed 2nd in Wellness Open Class 1 | Sophie took two 2nd places at ICN SA |
| summary | Sophie came 2nd in Wellness Open Class 1 at ICN South Australia Season B 2024, and 2nd in themewear at the same show. | At ICN South Australia Season B 2024, Sophie came 2nd in Wellness Open Class 1. She was 2nd in themewear at the same show. |
| tags | client result, team jd, competition, wellness, icn | competition, icn, icn south australia, season b, wellness, open class, themewear, 2nd place, 2024 |

## ig-shari · Shari's back, 2018 and 2020

| Field | Current | Proposed |
|---|---|---|
| caption | Shari, 2018 and 2020 | Shari, 2018 and 2020 |
| name | Shari's back, 2018 and 2020 | Shari went on to win Figure Novice at ICN Nationals |
| summary | Shari's back pose on the ICN South Australia stage in April 2018 and in November 2020, from her own post. She later won Figure Novice at ICN Nationals. | Shari posted these two back poses from the ICN South Australia stage: April 2018 on one side, November 2020 on the other.<br><br>She later won Figure Novice at ICN Nationals. |
| tags | client result, team jd, transformation, figure | transformation, figure, figure novice, back pose, icn, icn south australia, nationals, 2018, 2020 |

Notes: The headline now carries the win, since the photos are already in the caption.

## ig-one-year · The same competitor, one year apart

| Field | Current | Proposed |
|---|---|---|
| caption | One year apart | One year apart |
| name | The same competitor, one year apart | One year between these two stage photos |
| summary | A men's physique client on stage a year ago, above a back pose from a year later. The story caption: can't wait to roll out the new improved version. | "Can't wait to roll out the new improved version," read the story caption.<br><br>The top photo is this men's physique client on stage, tagged one year ago. Below it is a back pose from a year later. |
| tags | client result, team jd, transformation, physique | transformation, physique, men's physique, one year, back pose, before and after |

## ig-krissy-prep · Krissy kept building after prep

| Field | Current | Proposed |
|---|---|---|
| caption | Krissy, in prep vs now | Krissy, in prep vs now |
| name | Krissy kept building after prep | Krissy kept growing after prep |
| summary | Krissy put a photo from her prep next to a more recent one, captioned: in prep vs now, we growin'. | "In prep vs now, we growin'." Krissy's caption on a photo from her prep next to a recent one. |
| tags | client result, team jd, transformation | transformation, before and after, prep, growing, muscle |

Notes: Drop `muscle` if that reads as more than "we growin'" supports.

## ig-brooke-5-weeks · Five weeks into coaching

| Field | Current | Proposed |
|---|---|---|
| caption | Brooke, 5 weeks in | Brooke, 5 weeks in |
| name | Five weeks into coaching | Brooke, five weeks down |
| summary | Brooke at the beach and in the gym, five weeks in. The story caption reads: 5 weeks down and amazing changes. | Five weeks into coaching, Brooke posted one photo from the beach and one from the gym, captioned "5 weeks down and amazing changes". |
| tags | client result, team jd, everyday | everyday, progress, 5 weeks, beach, online coaching |

Notes: The current headline doesn't name Brooke. "Amazing" stays because it's her quote.

## ig-massimo · 1.3kg down heading into summer

| Field | Current | Proposed |
|---|---|---|
| caption | Massimo, 1.3kg down | Massimo, 1.3kg down |
| name | 1.3kg down heading into summer | Massimo, 1.3kg down with summer inbound |
| summary | Massimo's update on 18 September: 1.3kg down, with summer on the way. | 18 September, from Massimo: 1.3kg down, summer inbound. |
| tags | client result, team jd, everyday, fat loss | everyday, fat loss, weight loss, summer, check-in, 1.3kg |

Notes: "Summer inbound" is his own wording, from the alt text.

---

## Checks run on the proposals

- All 25 public ids covered. 2, 3, 5 and 6 skipped (hidden).
- No numbers, dates, placings or claims beyond the current text, alt and testimonial. The one deliberate change is the Day 75 summary (see its notes).
- No em dashes. No "journey", "transformation story" or "incredible" in the prose. "Transformation" stays only as a search tag.
- Openings vary: outcome first (Gabi, Matt, Gabriel), timeline first (Ethan, Jade, Day 75), person or struggle first (Akhil, Alanah, Maxine, Sarah), quote first (one-year, Krissy prep).
