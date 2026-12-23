# Handoff: Team JD site redesign, 2026-11-29

1. Branch `feature/landing-redesign` in `~/Github/TeamJD/site`, all uncommitted (about 100 changed files since 7c9f218). Nothing is committed, pushed or deployed.
2. Sandbox: http://localhost:3110 (`UI_AUDIT_PORT=3110 bash tools/ui-audit/serve.sh`, serves `site/dist`; rebuild with `cd client && npx vite build`). The public trycloudflare link is down: cloudflared failed twice with "failed to parse quick Tunnel ID" (Cloudflare's side).
3. Done today: service pages (session act with Jake coaching, included panels, questions from the CMS FAQs, pill path bar); the Services opening (first session above show day, plus subhero); About centred on Jake (act 2, his stage, a close with his photo); Contact (Jake, live Google map, 12px fields); Results (subhero, scroll-cue pill, no pills, Shari moved via CMS revision `results-copy-2026-11c`); the footer (Privacy/Admin under Start here); and the Services menu as a photo "stage" with an index (fourth round, awaiting Akhil's verdict).
4. Generated stills of Jake: log in `docs/redesign/explore/coaching/ledger.md`. All wait for Jake's approval before shipping, and clients are stand-ins.
5. Rules learned today: `docs/redesign/CORRECTIONS.md`, new sections "Generated photos" and "Execution, not just intent".
6. Tests: client 208 passing; server 247 passing at the last full run.
7. Open items: Form First's real website URL (Home's Jake line links to Google Maps for now); tablet and keyboard checks of the new menu; About and Contact slop-scan flags that predate today.
8. Dashboard: session "Redesign Jake's dashboard from scratch" (cms-fresh) built a triage Home in this same checkout. It's waiting on Akhil: one-at-a-time photo checks or a contact sheet. Its `.claude/launch.json` edit stays out of commits.
9. Next step: Akhil reviews the menu and pages, then says yes to commit the round.
10. Start a fresh session from this file; don't fork the old one.
