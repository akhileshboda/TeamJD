# AGENTS.md

Guidance for coding agents working in this repo.

For public Home and dashboard Results, follow the [root preflight](../AGENTS.md) before any other action. When working inside site/ use node ../teamjd.mjs with home or results. A STOP overrides all fallback instructions. On success, read the route below and the affected section of [design sources](docs/design-system/SOURCES.md). Even for read-only work, report the ticket or access gap, checkout mismatch, applicable design and token source, skill if any and first observable check. A mention in docs does not prove a command exists. Confirm package scripts and named scenarios in this checkout before recommending them.

## Start here for a page or feature

Open the [Team JD project](https://app.notion.com/p/3895192f0b2181cc82bcc6cd3b830d12) → [delivery review](https://app.notion.com/p/4285192f0b21810dbec8e0fb1e31ab99) → matching change if one exists. Use a named ticket directly after checking its project. Notion owns scope, status, acceptance and review. The review covers the signed-out phone path (stop before submission) and three existing CMS fixes. It grants no general build approval. Check the three linked pilot items before assuming a reported issue is still open. Never infer scope from an old “next” note or a branch name.

Before editing, state one line using existing facts: **ticket + outcome / checkout + branch + SHA + local changes / first observable pass / exclusions**. Confirm the plan below once. If Notion is stale or contradictory, compare the current request, parent and child item, then retain the last explicit acceptance criteria until the owner resolves a material discrepancy. Use a fresh, pinned Notion handoff for read-only review if provided. Without current ticket authority, report the gap and keep investigation read-only. Never use an old brief as the current backlog. If the target or criteria are unclear, inspect read-only and ask only for the missing decision.

The delivery review last named local `feature/landing-redesign` (verify live, never assume HEAD includes local inputs). From the repo root run `git worktree list --porcelain`, `git status -sb`, `git branch --show-current` and `git rev-parse HEAD`. Compare with the ticket. Locate the intended checkout before writing. Preserve dirty work including untracked references. Isolate changes from a verified base. A clean worktree omits local edits, so check required files and scripts there first. If they differ, use the intended source read-only and prepare a patch or resolve the baseline before building. Never reset or silently substitute a branch.

### Choose one entry

Use paths below from `site/`. The repo supplies implementation and commands. For any UI change consult the affected section of the [design source map](docs/design-system/SOURCES.md) first. It resolves patterns, tokens, imagery, breakpoints and historical conflicts.

- **Public page** — [page playbook](docs/redesign/PAGE-PLAYBOOK.md), [site direction](docs/redesign/SITE-DIRECTION.md), [Home brief](docs/redesign/BRIEF.md) or matching brief under `docs/redesign/` and route in `client/src/pages/`. Use [teamjd-brand](.claude/skills/teamjd-brand/SKILL.md) for visual or copy work. Use [breakpoint-pass](.claude/skills/breakpoint-pass/SKILL.md) only for responsive page work. Start with the affected section and its action.
- **Dashboard** — [CMS spec](docs/redesign/CMS-SPEC.md), [approved index](docs/redesign/approved/README.md) and affected `client/src/admin/` control. Respect approval labels and later decisions. Exercise the actual state and a nearby regression with scratch data.
- **Behavior or backend** — trace the relevant component, route or service and nearest test. Start with a failing case. No design skill for a behavior fix.
- For a new screen or new design direction only, consult `~/Github/agent-skills/START.md` and the applicable web-studio build stage if available. If absent, use the project references above. No generic skill overrides approved decisions. Missing required approval blocks only that choice.

### One review loop

Build the smallest slice → verify against acceptance → repair a measured failure and recheck once. If still failing, report the repro and cause before changing approach. Keep release gates intact. Resolve the repo dev → staging → main versus workspace develop → main conflict before promotion only.

- Local built preview from `site/` with synthetic scratch data and a free port: `UI_AUDIT_PORT=3100 bash tools/ui-audit/serve.sh`. For CMS layout, in a second shell from the same directory run `npm run review:cms -- --base http://localhost:3100` (rebuilds and checks served assets). The root launcher uses 3110 and skips rebuilding. Build first and match both ports if using it. Verify listener cwd, fresh build and served scripts/styles. Restart your own server after server edits. Unknown listener, stale report or mismatch means discard the evidence and start fresh on a free port. Never stop someone else's process.
- Staging only when in scope: use [deployment runbook](docs/deployment.md), confirm the deployed revision from the release record, staging host, `/healthz`, sign-in gate and affected path. Health alone cannot identify a build. Keep local, staging and live evidence separate.
- Return exact source (including dirty diff identity and untracked inputs), URL, environment, command, viewport/state, result, evidence link and remaining decision to the same item. Link it from delivery for review. Record design decisions once in the ledger. The timing pilot applies to the three linked changes there. Record time to first evidence and acceptance, review rounds and repeat reports on those items. Never infer acceptance from a passing check.

## Move at founder pace

Get the earliest real evidence, make the next decision, and keep moving. State the
likely reading in one line. Use one checkout and one preview for the active batch.
Start with the smallest useful slice that reproduces the defect, runs the main
path, or renders the idea. Batch independent checks.

- Make reversible decisions within the approved direction. Fix measurable defects
  directly. If a material choice needs Akhil, show one small rendered comparison
  early, lead with a recommendation, and record the decision once.
- Record accepted and rejected choices in the redesign references and
  [corrections ledger](docs/redesign/CORRECTIONS.md). Make measurable feedback a
  check at the reported viewport and state. If feedback repeats, repair the
  check or the reference that let it through.
- Run the smallest check that can change the next decision. If one fails, report
  the cause and change something relevant before retrying. Hand over one working
  preview and consolidated evidence. Use the full gate for release or when Akhil
  asks to go deeper, lock it in, or polish it.
- For interactive UI, exercise the affected control on the running build. Open
  the menu, sheet or dialog with the data and viewport that matter, then use the
  intended action and verify the outcome. Stop at confirmation or use a sandbox
  fixture for destructive actions. When a defect points to a shared component
  or layer, probe a nearby state that can fail the same way. Keep a focused
  regression in the existing gate for the failure that was found.
- Get Akhil's explicit yes before publishing, posting, sending, deploying,
  merging, or spending credits. Follow the existing release and Git rules.

## Notion ticket workflow

Notion tickets are the authoritative record of planned work, implementation
decisions, validation, and delivered value. Keep the existing Notion database
properties and status names; this policy does not prescribe a new database
schema. A ticket's owner is the accountable human owner or stakeholder named
in Notion.

Only edit a ticket or change its status when authorized to do so in that Notion
workspace.

Keep planning, execution, and evidence in the same active item. Use short
bullets for small changes. Link to the exact current repo references and build
evidence when they already cover the detail.

### Planning record — required before implementation

During the agent planning stage, add or confirm all of the following in the
ticket before implementation starts:

- Intended outcome and the problem being solved.
- Expected user or business value.
- In-scope work and explicit exclusions.
- Dependencies, assumptions, risks, and known constraints.
- Measurable acceptance criteria that can each be evaluated as pass or fail.
- A testing strategy mapped to every acceptance criterion.

The testing strategy must identify, where applicable:

- Automated tests and the behavior each test covers.
- Manual checks, including the environment in which they will be performed.
- Regression coverage for existing behavior that could be affected.
- Relevant edge cases and failure modes.
- Environment-specific, integration, rollout, or operational validation.
- The evidence that will demonstrate each criterion has passed.

Acceptance criteria must be planned before implementation, not reconstructed
after the work is complete to match what was built.

### Execution record — required during implementation

Keep the ticket current throughout the work. Record:

- Material implementation and product decisions, with their rationale.
- Scope changes and deviations from the approved plan.
- Blockers, risks discovered during implementation, and their resolution.
- Links to relevant code, commits, pull requests, designs, test results,
  deployment records, or other supporting artifacts.

Do not silently revise or weaken acceptance criteria. If a criterion becomes
invalid or impossible, document the reason and supporting evidence and obtain
approval from the ticket owner before revising or waiving it. Rerun all checks
affected by the approved change.

### Completion report — required before Done

Before requesting or making a transition to Done, add a comprehensive
completion report containing:

- What was completed, expressed in terms of observable behavior or outcomes.
- The user or business value actually delivered.
- Important technical or product decisions and why they were made.
- Any approved deviations from the original plan or acceptance criteria.
- Every current acceptance criterion, marked Passed or Failed, with supporting
  evidence for that result.
- Automated, manual, regression, edge-case, environment-specific, integration,
  rollout, and operational testing performed where applicable, including the
  results.
- Known limitations, remaining risks, and operational or rollout notes.
- Links to the implementation and validation artifacts.
- Follow-up work, with links to separate Notion tickets where those tickets
  exist.

Incomplete work must not be hidden in the completion report. It must either
prevent the ticket from moving to Done or be separated into a linked follow-up
ticket when it is genuinely outside the approved acceptance criteria.

### Done gate

A ticket may move to Done only when every current acceptance criterion has
passed and its supporting evidence is recorded in the ticket. A failed,
untested, or blocked criterion prevents the transition to Done. Agent
completion claims, code review, or implementation alone do not replace the
required acceptance evidence.

If criteria were revised or waived, the ticket owner's approval, rationale,
and evidence must be recorded before the Done transition, and every applicable
check must have been rerun successfully.

## What this is

Express-powered marketing/coaching-funnel site for Team JD (Jake Dedert —
bodybuilding/physique coaching, Adelaide + remote), with a Dropbox →
Cloudflare R2 pipeline for server-managed media. Two-project layout:

- **`server/`** — Express backend, CommonJS (`require`), Node's built-in test runner.
- **`client/`** — Vite + React 18 SPA, ESM (`type: module`), Vitest.

Full asset-pipeline diagram, env var reference, Dropbox/R2 setup, and the
deploy runbook are already documented in `README.md` and
`docs/deployment.md` — read those before re-deriving this from code.
Host-specific deploy commands live in the untracked local `deploy.md`.

## Commands

Run from `site/` unless noted. Check this checkout’s package scripts first.

- `npm run dev` — Express (3000) + Vite dev server (5173) concurrently.
- `npm test` — backend only: `node --test` over `server/**/*.test.js`
  (sequential, `--test-concurrency=1` — tests share state like the SQLite
  session store, so don't parallelize).
- `cd client && npm test` — frontend: `vitest run` (jsdom environment).
- `npm run build` — builds the client into `../dist`, which Express serves
  in production.
- `npm run sync-assets` / `sync-assets:dry-run` — run the Dropbox→R2 sync.
- `npm run rebuild-assets:dry-run` — **destructive**; purges and replaces
  all R2 objects. Never run the non-dry-run version without explicit user
  confirmation (it requires `-- --confirm PURGE_SITE_ASSETS` itself).
- `npm run deploy:production` / `deploy:staging` — rsync-based deploy to
  the server. See `docs/deployment.md`. Never run without the
  user explicitly asking — this touches production.

There is no lint/format tooling and no CI configured. Don't invent an
`npm run lint` command or assume a pipeline gate exists.

## Code organization

- Backend routes: `server/routes/*.js` (each with a co-located `*.test.js`).
- Backend cross-cutting logic: `server/middleware/*.js` (rate limits, the
  maintenance-mode gate, client-IP resolution, visit logging).
- Backend business logic: `server/services/*.js` — the asset pipeline
  (`assetSync.js`, `assetOptimizer.js`, `assetClassifier.js`,
  `assetOrganizer.js`, `assetManifest.js`, `r2.js`, `dropbox.js`), plus
  mail (`services/mail/`), Turnstile verification, enquiry validation.
- Frontend pages: `client/src/pages/`; shared components:
  `client/src/components/`; app-wide state: `client/src/context/`
  (there's no Redux/Zustand — just React context + hooks).
- Tests live next to the file they cover (`Foo.jsx` + `Foo.test.jsx`), for
  both server and client.

## Non-obvious behavior worth knowing before touching it

- **`MAINTENANCE_MODE`** (`server/middleware/maintenanceMode.js`): explicit
  `MAINTENANCE_MODE=true/false` always wins (and the dashboard's Settings >
  Site visibility over that); unset, it defaults to **on**
  whenever `NODE_ENV=production` and `APP_ENV !== 'staging'`, and off
  otherwise. `/healthz`, `/assets*` and the dashboard are always exempt. This is separate
  from the static `503.html` reverse-proxy fallback — see README's
  "in-app gate vs. process-down page" explanation before changing either.
- **Staging gate** (`server/middleware/siteGate.js`, `server/routes/siteAuth.js`,
  `client/src/components/AuthGate.jsx`): a username/password screen from the
  `SITE_AUTH_*` accounts. Unset `SITE_AUTH_ENABLED`, it is on only when
  `APP_ENV=staging`. Pages still load (so React can show the sign-in), but
  every `/api` route except `/api/auth` and `/api/admin` answers 401 until
  signed in; dashboard admins pass. Never default it on for production, whose
  `.env` has no accounts.
- **`NODE_ENV=production` is set on both the production *and* staging PM2
  apps** (staging needs it for secure cookies) — `APP_ENV=staging` is the
  actual environment discriminator. Don't branch on `NODE_ENV` alone.
- **SPA fallback in `server/app.js`** is a whitelist (`/`, `/about`,
  `/services`, `/services/:slug`, `/results`, `/contact`, `/privacy`), not
  a blanket `app.get('*', ...)` — adding a new client route means adding
  it here too, or it'll 404 instead of serving `dist/index.html`.
- **`/assets` vs `/api/assets`**: `/assets` (proxied by Vite in dev) serves
  the generated image-optimizer cache (`public/assets/generated/`);
  `/api/assets/:key` is the manifest-backed redirect to the real R2 URL.
  Don't conflate them when debugging broken images.
- **Client IP trust**: `server/middleware/clientIp.js` only trusts the
  `CF-Connecting-IP` header when the direct TCP peer is loopback (the local
  Cloudflare tunnel); otherwise it uses the raw socket IP. This backs rate
  limiting and visit logging — never widen it to trust `X-Forwarded-For` or
  CF headers unconditionally, that would let clients spoof their identity.
- **Enquiry rate limiting is three-layered**: per-IP, per-email (HMAC'd with
  `SESSION_SECRET`, not stored raw), and a global daily cap — see
  `server/middleware/rateLimits.js`. Changes to the enquiry flow can trip any
  of the three independently.
- **Find Your Fit / Competition Prep gating is client-side only** —
  `context/FindYourFitSession.jsx` stores a quiz outcome in `sessionStorage`
  and components like `ServiceReadinessGate.jsx` gate on it. It's a
  lead-qualification UX funnel, not an auth/security boundary; there's no
  server-side enforcement.
- Asset resolution on the client goes through `useAssets.js`
  (`resolveAsset(path, fallback)`), not raw `<img src>` paths. Manifest keys
  ending `-2` are often line-art icons, not photos — view before using one.
  Signed URLs in `data/asset-manifest.json` expire; fetch current ones via
  the running dev server's `/api/assets/{key}`, not the file directly.
- **Dashboard content (`/admin`).** Services, FAQs, results and settings come from
  the content store through `useContent('<collection>')` / `useSettings()`, never from
  JSON files (`server/seed/*.json` only seeds a fresh store). Keep public output
  shapes unchanged when editing `server/services/cms*.js`: the seed round-trip tests
  pin them. Images and videos Jake can replace go through
  `useMedia()(slotId, builtInPath, builtInAlt)`; slot ids must exist in
  `server/services/mediaSlots.js` (`mediaSlots.test.js` checks for drift). Pages
  name their search listing with `usePageMeta({ page })` (built-in words in
  `client/src/content/siteDefaults.js`). See README "Jake's dashboard".
- **`whileInView` stagger animations** (`SectionReveal.jsx`) can render
  invisible if placed above the fold and mounted before async data
  resolves — mount the stagger container only once data is loaded.

## Dashboard changelog — required for user-facing changes

Every change Jake or a site visitor would notice ships with a new entry in
`server/content/changelog.json` (shown on the dashboard Home under What's new
and at `/admin/changelog`). Add it at the top, newest first, as
`{ "date": "YYYY-MM-DD", "text": "..." }`, in the same commit as the change.
Write it in plain, non-technical words (no "server", file or code names); start
dashboard features with `Dashboard: `. Skip it only for internal-only work
(tests, docs, refactors, tooling).

## Branches — only main, staging and dev on GitHub

`origin` keeps exactly three long-lived branches, each matching what runs:

- `main` — what production runs. Deploy production only from `main`.
- `staging` — what staging runs. Deploy staging only from `staging`.
- `dev` — integration; feature/fix branches merge here first.

Flow: feature branch → `dev` → `staging` (deploy, check) → `main` (deploy).
Keep feature/fix branches local, or delete them from `origin` once merged. Don't
create dated `deploy/*`, `integration/*` or per-environment branches.
