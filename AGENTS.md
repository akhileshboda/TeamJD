# Team JD

For these two routes start in the repo root. Run one standalone command exactly as printed. No command chaining, exit-code echo, pipes or redirects. It prints PASS or STOP itself.

- Public Home → `node teamjd.mjs home`
- Dashboard Results including phone Cancel → `node teamjd.mjs results`

On STOP or denial, return only the blocker. Do not continue, switch branches, propose commands, edit or guess the source.

On local PASS, open site/AGENTS.md and fetch the linked project, delivery and applicable change ([Results pilot](https://app.notion.com/p/4285192f0b21811e9ad2d5c2b474d8c0)) directly with the live Notion connector. Check the source and acceptance against this checkout. A local pin cannot prove live scope. On missing access, stale evidence or conflict, stop. Cite each retrieved page ID, status and the relevant acceptance detail. Report the named task and scope, revision and local changes, design and CSS owners, skill decision, stale assumptions, and the exact first user actions with their expected outcome. A review request never implies a new build. See [the project route](site/AGENTS.md) before implementation and for other tasks.

The [source pin](docs/TEAMJD-REVIEW.md) tracks the exact checkout and selected inputs. Only the review lead reconciles changes, outside a stopped review. Never substitute prior snapshots.

## Other work and tools

Use [site/AGENTS.md](site/AGENTS.md) for ticket scope, implementation and proof. The app runs from `site/` (Express and server tests), with Vite, React and Vitest in `site/client/`. Root npm test is a placeholder and root gh-pages deployment is legacy. Run routing tests from the root with `node --test teamjd.test.mjs`.

Open skills by file path on demand, regardless of what the host lists. Follow the [project selector](site/AGENTS.md#choose-one-entry). For geometry checks only, use [layout-audit](.claude/skills/layout-audit/SKILL.md) alongside the actual interaction. Generic impeccable, web-design-guidelines and the three different ui-ux-pro-max copies are optional on request. They do not set Team JD requirements.
