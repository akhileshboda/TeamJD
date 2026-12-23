# Page playbook: how a page gets built

See the [design source map](../design-system/SOURCES.md) for current authority, exceptions and historical conflicts before using these details.

Start with the pace rule in [AGENTS.md](../../AGENTS.md). Use the page's brief and the relevant checks in [CORRECTIONS.md](CORRECTIONS.md). Open `SITE-DIRECTION.md`, the `teamjd-brand` skill and `PLAYBOOK-REFERENCE.md` as needed for direction, asset QC and tools.

## The page loop

1. **Get the page running.** Start with the smallest affected section, main action or broken state. Build from the approved system. If the direction needs a material choice, show one small rendered example early and recommend a direction before applying it across the page.
2. **Finish and show once.** Compare the affected states and widths against the approved references, run the checks that cover the change, and hand over one working preview. Include the comparison, relevant results and any open decision. Put reusable feedback in the ledger as it arrives. Add the required changelog entry for user-facing changes.
3. **Run the full gate for release or explicit lock-in.** Build, run the client and server tests, the kit verifier with `--full`, the nav and photo checks, and the fresh-eyes review of 1440, 820 and 390 captures. Record the gate in `<PAGE>-DONE.md`. Commands are in `PLAYBOOK-REFERENCE.md`. Ship only on Akhil's yes.

## Look before you show (enforced)

- Review the changed screen on the running build before handing it over. The Claude Stop hook (`tools/showgate.py`) is a reminder. It can detect some image opens but cannot establish the route, build, or visual judgment, and does not run in Codex.
- For CMS viewport changes, use `npm run review:cms` against the running loopback sandbox. It builds, verifies the browser's scripts and styles, runs the required fit cases, and captures the 1025 × 955 review size. An interrupted diagnostic can use `--resume` on the same build and URL. Start review evidence fresh.
- Compare the changed render with the relevant approved reference. Use Home and About for the public system and `approved/` for the dashboard. Show the comparison inline when available and call out the differences that matter to the decision.

## Numbers (the one source for this site)

| | |
|---|---|
| Acts per page | 4 at most |
| Widths | 1440, 820, 390 (the gate adds 1024 and 320) |
| Comps | 2 or 3, only where no locked act type fits |
| Fix rounds on one approach | 2, then change the approach and say why |
| Parallel page sessions | 3, each with its own port from 3141 and its own photo list |
| Session size | one active page or batch per checkout |

## Corrections

Record decisions and corrections in `CORRECTIONS.md` with the relevant screen, state and reference. Checks for the current change belong in the current batch. The full ledger review belongs in the release gate.

## Site-wide rules (locked by Akhil, 2026-11-28)

These replace per-page direction rounds. A page is built straight from the system and reviewed once.

1. **Build from the system:** no direction frames for new pages. Use the locked act types:
   - About's split, Services' opening, the pinned result stepper, the full-height split, the full-bleed stage, the framed act, a type-only close;
   - the tone ladder (ice `#dbeaf3`, dim ice `#b8cbd6`, graphite `#20262a`, `#0c0e10`);
   - Home's type, frames and pill buttons;
   - the motion vocabulary: kit acts with `--p`, the seam slide, lights rising from the floor, reveals.
2. **Never repeat a photo** across pages. For an existing layout, preserve the slot and flag missing live verification. Type-only was a historical option for new concepts.
   - **Exception:** CMS result photos may appear on Results and as proof on their own service page. That's what the results collection is for.
   - **Allocation:** each parallel page has its own list of unused photos (in its brief), so concurrent sessions never collide.
   - Run `photos.mjs --page <Page>` at the gate.
3. **Review once, when finished.** The working preview and the checks that cover the change arrive together. Batch feedback at that review.
4. **Desktop, tablet and phone in the same run** (`site/.claude/skills/breakpoint-pass`). No stacked placeholders.
5. **Prices only on a service's own page,** at its foot beside the booking button. Never on Home, the Services overview, Contact or in a heading, so the price never discourages a visitor early (Akhil, 2026-11-27, 2026-11-29).
6. **No name or year captions** on photos of Jake. It's clear who he is.
7. **A session that runs unattended never waits on Akhil.**
   - It never calls `preview_start` or opens the Browser pane: both can wait on an approval only Akhil can answer.
   - On 2026-11-27 that froze all three parallel page sessions overnight, about 15 minutes after they started.
   - Use the [project preview instructions](../../AGENTS.md#one-review-loop) with a fresh build and headless review.
   - Only concurrent sessions need separate ports in their briefs, from 3141 up. All three picked 3140 on their own.
   - Anything that needs Akhil goes in the final report, and the run carries on.
