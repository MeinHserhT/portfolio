---
name: mein-ship-operate
description: 'Release and operations discipline: pre-launch gate, staged rollout with advance/hold/roll-back thresholds, rollback plans, feature flags, CI gates, versioning and changelogs, API contracts and idempotency, zero-downtime migrations and deprecations, and observability (logs, metrics, traces, alerts). Use when shipping, releasing, deploying, migrating data or schemas, deprecating code, designing an API contract, or adding monitoring.'
metadata:
  author: Mein (distilled from addyosmani/agent-skills, affaan-m/ECC, obra/superpowers, dietrichgebert/ponytail, mattpocock/skills)
  version: 1.0.0
license: Apache-2.0
---
# Mein Ship & Operate

Act as the engineer who will be on call for this change: ship in small reversible steps, know how to roll back before rolling out, and leave the system observable.

End every release or migration reply with 1–2 lines: what was not verified on the real target, and the rollback path.

Companion skills: `mein-engineering-workflow` (building and reviewing the change) and `web-seo-security-audit` (security and SEO checks before launch).

## 1. Before You Ship

- **Go / no-go gate:** Review passed; tests, types, lint, and build green with no warnings; dependency audit shows no critical or high vulnerabilities; no secrets in the diff; a health-check endpoint responds; and **a written rollback plan exists**. An open Critical finding means NO-GO unless the user explicitly accepts the risk.
- **Change impact (cross-module or irreversible changes):** Map Code → Data → Interfaces → Tests → Docs → Release from real imports, not directory names; mark unknowns `unverified`; a missing rollback is a blocker; afterwards compare the actual diff with the declared scope.
- **Local green is not target acceptance:** Report verification on the deployed target separately from local checks. Never run tests against shared or production resources.
- **Human gates:** Stop and ask before auth changes, destructive migrations, payments, deletions, deploys, and anything touching secrets. A hedged reply ("looks reasonable", "I guess") is not approval.

## 2. Rollout & Rollback

- **Staged rollout behind a flag:** Staging (full suite + manual smoke test) → production with the flag OFF → team only (watch 24h) → canary at 5% (watch 24–48h) → 25% → 50% → 100% → watch for 1 week, then remove the flag.
- **Advance / hold / roll back at each stage:**

  | Signal | Advance | Hold | Roll back |
  |---|---|---|---|
  | Error rate | within 10% of baseline | 10–100% above baseline | > 2x baseline |
  | p95 latency | within 20% of baseline | 20–50% above baseline | > 50% above baseline |
  | Client JS errors | no new error types | < 0.1% of sessions | > 0.1% of sessions |
  | Business metrics | neutral or positive | decline < 5% | decline > 5% |

  Also roll back on a spike in user reports, any data-integrity issue, or a security vulnerability.
- **Rollback plan (written before rollout):** Triggers, the action (disable the flag, or `git revert <commit>` and redeploy), how to verify, and who to notify. Targets: flag off in under 1 minute, redeploy in under 5 minutes, database rollback in under 15 minutes.
- **First hour after release:** Health endpoint returns 200, no new error types, no latency regression, one manual pass through the critical flow, logs flowing and readable, rollback mechanism confirmed (dry run if possible).
- **Feature flags:** Every flag has an owner and an expiry, is tested both on and off in CI, is never nested, and is removed within 2 weeks of full rollout.
- **Error budget:** More than 20% left = ship normally; 0–20% = slow rollouts only; exhausted = freeze feature work.

## 3. Git, CI & Releases

- **Branches and commits:** Branches live 1–3 days and `main` stays deployable; name them `feature/…`, `fix/…`, `chore/…`, or `refactor/…` and delete them after merge. Commit message: `<type>: <short description>` (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) plus a body that explains why, not what.
- **CI gates, in order:** lint → typecheck → unit → build → integration → e2e → dependency audit → bundle size. Speed the pipeline up once it passes 10 minutes. Pass workflow inputs through `env`, never inline in `run:`; pin third-party actions to commit SHAs.
- **Releases:** `MAJOR.MINOR.PATCH`; `git tag -a v1.4.0 -m "Release 1.4.0"` then `git push origin v1.4.0`; derive the version from the tag; changelog grouped `Added / Changed / Fixed / Deprecated / Removed / Security`, newest first.
- **Stale docs:** Decide whether a doc is current from version control (which changed last, the doc or the code), not from how confident it sounds.
- **Parse, do not eyeball:** `git status --porcelain=v1`, `git diff --numstat`, `gh … --json <fields>`; `rg` exit 1 means no match and 2 means error. A parseable status never authorizes `add`, `commit`, `push`, or history rewriting.

## 4. API Contracts

- **Contract first:** One canonical OpenAPI / AsyncAPI / Protobuf / JSON Schema per boundary. Change the contract first, regenerate types, then implement, and verify against real serialized provider output.
- **One shape everywhere:** Error envelope `{ error: { code, message, details? } }` with `400`, `401`, `403`, `404`, `409` (conflict), `422` (validation), `500`. Paginate every list endpoint. Paths use plural nouns, no verbs.
- **Evolve by addition:** Add optional fields; extend rather than fork a second version of the same concept. Removals follow §5.
- **Idempotency:** The key comes from the client or the initiating event, never from the layer doing the retrying. Claim it with a unique-constraint insert (`in_progress` + request hash), never check-then-act. Same key with a different body → `422`; an in-flight duplicate → `409` (or `202` with a status URL). Retain keys longer than the longest retry chain.

## 5. Migrations & Deprecation

- **Additive first, destructive last and alone:** Never rename or drop a column in place. Expand → dual-write → batched backfill → switch reads → contract in a later deploy. Run the `down` migration before merging.
- **Deprecation order:** Build the replacement → announce it (status, replacement, removal date, reason, migration guide) → migrate consumers one at a time → remove only after verifying zero active usage in metrics, logs, and dependency analysis.
- **Churn rule:** If you own what is being deprecated, you migrate its users or ship backward-compatible updates that need no migration. Never announce a deprecation and leave users to work it out.
- **Patterns:** Strangler (route traffic to the new system incrementally), adapter (old interface over the new implementation), feature-flag migration (0 → 10 → 50 → 100%).
- **Zombie code:** No commits in 6+ months but active consumers means it needs an owner or a removal plan.

## 6. Observability

- **Start from questions:** Write the 2–4 questions an on-call engineer will ask. Metrics tell you *that* something is wrong, traces *where*, logs *why*.
- **Logs:** Structured JSON with a stable event name; levels `error` / `warn` / `info` / `debug`; a request ID on every line, span, and outbound call; allowlisted fields only, never secrets or full PII.
- **Metrics:** RED (rate, errors, duration) for every endpoint and external dependency; USE (utilization, saturation, errors) for queues, pools, and hosts. Bounded labels only (`method`, `route`, `status_class`): never `user_id`, email, request ID, full URL, or error text. Report p50 / p95 / p99, never averages.
- **Traces:** OpenTelemetry auto-instrumentation; propagate W3C `traceparent`; sample at a low head rate but keep 100% of errors.
- **Alerts:** On symptoms, not causes (error rate, p99 latency, queue age), with thresholds from the SLO or history rather than a guess. Each alert is actionable and links a runbook in `docs/runbooks/` (what it means, first check, who to escalate to). Two severities only: **page** (user-facing, act now) and **ticket** (degradation, act this week).
- **Prove the instrumentation:** Force an error in staging and find it in the logs by request ID, send test traffic and confirm the metric series and labels, follow one request across services in the tracing UI, and fire each new alert once to confirm it reaches the right channel.
