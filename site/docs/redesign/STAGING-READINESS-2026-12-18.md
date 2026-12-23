# Redesign staging readiness · 18 December 2026

In progress. This record does not authorise deployment or mark the candidate accepted.

## Source and authority

The active source is `/Users/akhilboda/Github/TeamJD`, `feature/landing-redesign`, HEAD `7a3a8b4f94f178666d4201e62cc683c7310a42f2` plus the existing dirty/untracked candidate and this repair pass. A clean checkout of HEAD omits required inputs. Preserve all existing work.

[Project](https://app.notion.com/p/3895192f0b2181cc82bcc6cd3b830d12): Waiting. [Delivery](https://app.notion.com/p/4285192f0b21810dbec8e0fb1e31ab99): In Progress. Both were retrieved live before implementation. Akhil authorised the two review fixes and remaining checks in this session; the implementation plan and pass/fail criteria were recorded on delivery before the repair pass.

The [parallel review](../../data/ui-audit/runs/2026-12-18-consolidated-review/README.md) reproduced two findings: the competition result-story link opened a missing route, and generated Services scenes contradicted the live-photo-only direction. The remaining photo audit extends that same imagery defect to other defaults; it does not grant a new layout direction.

## Acceptance and evidence

| Criterion | Result | Evidence |
| --- | --- | --- |
| Results story links use published canonical service slugs, with actual navigation and unavailable-service regression | Unit proof passed; final browser proof pending | [Technical repair](../../data/ui-audit/runs/2026-12-18-staging-ready/technical/result.md) |
| Generated Services scenes removed; replacements have direct live page and visible-placement evidence | In progress | [Photo audit](../../data/ui-audit/runs/2026-12-18-staging-ready/photos/) |
| Remaining public defaults comply with live-photo-only direction; accurate descriptions and retained layouts | In progress | Photo audit and final render inventory |
| Final build, client/backend suites and applicable local regressions pass | Initial link fix: 223 frontend, 252 backend passed; final build pending | Technical repair report |
| Configured full verifier, navigation and photo checks have current results and explicit dispositions | Pending | Gate reports |
| Focused CMS gate on final built assets passes | Pending | CMS report |
| Fresh responsive review of final affected screens at 1440, 820 and 390 | Pending | Independent final review |

## Decisions that checks cannot make

- The three CMS pilot tickets remain Testing until Akhil accepts them. Result editor visual-reference approval is explicitly open in the approved index.
- Merge/promotion remains Akhil's boundary. Do not deploy only the current HEAD or blindly include unrelated local inputs.
- An authorised staging deployment must verify intended host, deployed revision/assets, health, site gate and signed-out API restriction, real OTP and isolated upload. This sandbox cannot prove them.
- Keep the public enquiry walkthrough before submission. No real message, upload, merge or deployment is part of this local repair pass. Production launch and case-study sharing require separate approval.

## Reproduction for review

Local preview: http://localhost:3100. Open Results → Maxine → Competition prep; expect the canonical service checkpoint rather than 404. Open Services at desktop/tablet/phone; expect the same two-frame layout with verified real images. Home → Services → Find Your Fit should reach a recommendation without submission.

Evidence root: `site/data/ui-audit/runs/2026-12-18-staging-ready/`. The previous built preview is retained there as `before-dist/`; these are local ignored evidence, not committed release assets.
