# Task #132: File KNOWN_ISSUES #11 upstream issue to geldata/gel

**Status:** 🔴 Backlog — surfaced during PR #118/#120 cleanup (2026-07-28)
**Branch:** N/A (no code change — GitHub issue filing)
**Scope:** `.omo/drafts/geldata-gel-issue-pointers-empty.md` → github.com/geldata/gel/issues/new

---

## TL;DR

Draft for the `geldata/gel` upstream bug is ready at `.omo/drafts/geldata-gel-issue-pointers-empty.md`. The issue describes the gel 7.1 `.pointers` regression for types extending 3+ abstract base types. Filing is a **human action** (requires maintainer engagement, reproduction confirmation, code-review back-and-forth).

---

## What's done

- ✅ Reproduction isolated to minimal ESDL: 3 abstract base types + 1 concrete extending all
- ✅ Bisect scope narrowed: gel 6.2 works, gel 7.1 broken
- ✅ Workaround applied locally via PR #118 (`generate:edgeql` skips broken queries step)
- ✅ Root cause documented in `docs/KNOWN_ISSUES.md #11`
- ✅ Draft issue written: `.omo/drafts/geldata-gel-issue-pointers-empty.md` (~6.5 KB, ready to paste)

## What's NOT done (blocking on user)

- ❌ Issue filing — requires GitHub account + access to `geldata/gel` repo
- ❌ Reproduction repo (optional) — user must publish a minimal repro repo for maintainers to verify
- ❌ PR linking — after issue is filed, update `docs/KNOWN_ISSUES.md #11` with the issue URL

---

## Filing checklist

When filing the issue:

1. **Open** https://github.com/geldata/gel/issues/new
2. **Title:** `[BUG] schema::ObjectType.pointers returns empty for types extending 3+ abstract base types (regression in gel 7.1)`
3. **Body:** Paste content from `.omo/drafts/geldata-gel-issue-pointers-empty.md` (excludes the "Contact" section — replace with your GitHub handle)
4. **Labels:** `bug`, `regression`, `area: introspection` (if labels exist)
5. **Milestone:** none

---

## After filing

Once the issue exists:

1. Add the issue URL to `docs/KNOWN_ISSUES.md #11` in the "Рекомендуемый path" section
2. Update `docs/KNOWN_ISSUES.md #11` "Workaround applied" line to reference both PR #118 (workaround) and the new issue (true fix tracking)
3. If maintainers request a repro repo, publish the minimal schema as a separate GitHub repo:
   - `gel.toml` with `server-version = "7.1"`
   - `dbschema/default.esdl` with the 3-abstract-base + concrete type
   - `package.json` with `@gel/generate` script
   - `README.md` with `pnpm install && pnpm generate:edgeql` showing empty output

## Tracking states

| Upstream response | Next action |
|---|---|
| Maintainer confirms + opens PR | Backport fix → drop PR #118 workaround once released → revert `generate:edgeql:full` script |
| Maintainer asks for repro | Publish repro repo, link in issue thread |
| Issue closed as "by design" / "won't fix" | Re-evaluate: accept permanent workaround (PR #118) OR refactor `PublicationActionOrderExecution` to break 3-base chain (option d from KNOWN_ISSUES #11) |
| No response in 30 days | Ping maintainers OR escalate via kvads project README linking to local workaround |

---

## Score impact

0pt directly. Indirectly: unblocks future `pnpm generate:edgeql` regeneration without manual workaround (currently requires `generate:edgeql:full` script).

## Open Questions

1. **License** — does publishing the repro repo under MIT/BSD/etc. align with kvads project license? (Check `LICENSE` at root.)
2. **Private vs public** — should the repro repo be public (helps gel maintainers) or private (kvads IP concerns)?
3. **Maintainer relationship** — does kvads project have any existing channel to geldata team (Discord, Slack, email) for faster triage?
