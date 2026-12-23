# Team JD review startup

Use the [root commands](../AGENTS.md) for each new review. A PASS verifies only the local candidate. Every reviewer must then fetch the [project](https://app.notion.com/p/3895192f0b2181cc82bcc6cd3b830d12), [delivery](https://app.notion.com/p/4285192f0b21810dbec8e0fb1e31ab99) and [Results change](https://app.notion.com/p/4285192f0b21811e9ad2d5c2b474d8c0) when applicable via live Notion. Confirm the links between records, current status, branch, acceptance and exclusions. Missing access, conflicting scope or stale evidence stops review. A local check cannot authorize work or prove a browser result.

## Maintaining the source pin

The ignored private file `.cache/teamjd-source.json` records only worktree identity and selected file digests. It remains valid across sessions while path, branch, HEAD and route inputs match. Counts describe the checkout and can change independently. This replaces the old hourly Mac source cache. Never store Notion content here. A different checkout, even at the same commit, needs independent verification.

Only the review lead in a separate maintenance task can establish or replace the pin. Never auto-refresh on failure.

### Authorized image-placement follow-up · 23 December 2026

Akhil explicitly instructed: “Resolve the source-gate mismatch properly, preserve the local fixes, then finish the checks and deploy to staging only. No production changes.” The active follow-up is `/private/tmp/teamjd-image-placement-fix` on `feature/public-image-placement`, based on the previously verified staging revision `b888347d0a555d297502c21c831cb8a39060a6f3`. The original `feature/landing-redesign` checkout and all its dirty inputs remain preserved. Live project/delivery/Results IDs and statuses were fetched again before this maintenance; delivery still names the original source, so this later owner instruction supplies the specific follow-up mapping. The earlier denied Notion append is not retried.

The gate recognizes these two named review branches only. Each checkout needs an independently reviewed private pin matching its real path, branch, HEAD and selected inputs. No branch alias, arbitrary override, automatic repin, relaxed file checks or source substitution is allowed. Reconcile the follow-up pin again after committing. Release still proceeds feature → dev → staging under existing permissions; this mapping authorizes no production work.

1. Fetch the live records above. Verify the named checkout against Git worktrees, branch, full SHA and local changes. Compare the previous pin and inspect differences, including untracked design references and package scripts. Resolve any discrepancy before proceeding.
2. From the candidate root run `node teamjd.mjs inspect`. This read-only command prints both proposed records without granting PASS. Compare them to the verified checkout. Save the reviewed JSON in the ignored path above (private directory, mode 0600 file). Preserve the prior pin for rollback. Never stage a pin.
3. Run `node --test teamjd.test.mjs` and both standalone root commands. A commit changes HEAD even if file bytes stayed identical. Reconcile after committing. Use fresh build and interaction evidence per [site/AGENTS.md](../site/AGENTS.md) before handback.

## Isolated review harness only

The optional docs/teamjd-routing overlay sets TEAMJD_SOURCE to the verified candidate and TEAMJD_HANDOFF to a private absolute JSON path outside Git. An explicit handoff still expires after one hour because it includes scope. It must contain both source records, fetch time in epoch milliseconds as `time`, `project` (id, status, delivery ID), `delivery` (id, status, source, notes, children IDs) and `change` (id, status, checks). Use undashed page IDs and fresh values. Never supply excerpts to runners. Keep both variables unset in ordinary sessions. Missing or invalid explicit handoffs cannot fall back to a source pin.
