# Refresh the Team JD review handoff

The pilot checks Home and dashboard Results on the candidate named by [delivery](https://app.notion.com/p/4285192f0b21810dbec8e0fb1e31ab99). It never switches, builds or edits. A local PASS covers selected source inputs only. Keep the normal browser and release gates.

## Provisional live validation on the Mac

Every runner must fetch live Notion records. Never supply excerpts in its prompt. The lead first verifies the live records and source. For fresh sessions without an inherited environment, save **only** time, home and results from the procedure below in a private, mode 0600 file at `~/Library/Caches/TeamJD/review-landing-redesign.json`. The pin expires after one hour. Each runner checks live scope independently. Missing or expired inputs stop the route. Refresh on any source change. Do not replace an unrelated file.

## Lead and overlay verification

The lead agent prepares one private handoff for the review session. Use the Notion connector to read the linked project, delivery task and Results pilot item. Confirm the relationships, current source, decisions and status. If access fails or sources disagree, report what is missing. Never reconstruct a receipt from examples or an older report. Do not copy credentials, client records, media or the review conversation.

1. From the active repo root, use a private temporary directory outside Git. Export `TEAMJD_HANDOFF` as the absolute path of a new JSON file there. Use mode 0600. Only when testing a docs overlay on docs/teamjd-routing, also export `TEAMJD_SOURCE` as the absolute verified product worktree root. Leave it unset in the real checkout.
2. Store only the fresh excerpts below. IDs are the undashed Notion page IDs. Keep original text. This is a trusted local convenience for the lead, not a signed attestation.
   - `time` is the fetch time in epoch milliseconds. Refresh within an hour, immediately on change or before handback.
   - `project` has id, name, status, milestone and delivery (linked task ID).
   - `delivery` has id, name, status, source (current checkout text), notes and children (linked pilot IDs).
   - `change` has id, name, status, notes and checks for the Results ticket.
3. Inspect the actual Git branch, HEAD, status and needed local files. Cross-check the intended candidate independently before pinning. Add `home` and `results` from the following read-only inspection to that same object. A changed hash requires reconciliation before repinning. Never point the app at the docs overlay.

```sh
node --input-type=module -e 'import {inspect} from "./teamjd.mjs"; const root=process.env.TEAMJD_SOURCE || process.cwd(); console.log(JSON.stringify({home:inspect(root,"home"),results:inspect(root,"results")}))'
```

Run the normal preflight from [AGENTS.md](../AGENTS.md) with the handoff environment inherited. The script checks branch, registered path, HEAD, route-specific file bytes, command definitions and ticket metadata. It does not contact Notion or authenticate the file. Counts include unrelated changes and are informational. The digest is not a full build ID. On failure resolve the specific authority or source mismatch without modifying the user's work. On the isolated overlay only, `node --test teamjd.test.mjs` with both variables exercises the integration tests. Without the overlay, only unit tests apply.

Archive significant results on the originating ticket when authorized. Never commit the temporary receipt. Revisit this pilot-specific mapping when the approved candidate or ticket status changes.
