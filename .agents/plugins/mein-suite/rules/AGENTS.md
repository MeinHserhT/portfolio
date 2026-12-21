# Mein Suite — Skill Router

This workspace ships the `mein-suite` plugin (8 specialized skills). Keep context lean: activate only the 1–3 skills matching the current task rather than loading all 8 at once.

Project-level `DESIGN.md`, `CONSTRAINTS.md`, `GLOSSARY.md`, and ADRs override generic defaults.

| Task / Trigger | Activate Skill |
|---|---|
| Planning, coding, refactoring, TDD, debugging, code review, Ponytail, CodeGraph | `mein-engineering-workflow` |
| Visual design, layout, typography, palette, motion, anti-slop, live CWV check | `mein-frontend-design` |
| Forms, dialogs/overlays, states, keyboard/focus, responsive reflow, tables/charts, i18n | `mein-ui-interaction` |
| Landing/UI copy, headlines, CTAs, errors, empty states, onboarding, AI-slop prose | `mein-ux-writing` |
| Technical SEO, CWV/WCAG 2.2 AA audit, 43-vector security audit, AgentShield | `web-seo-security-audit` |
| Go/no-go gate, staged rollout, rollback, feature flags, CI/release, API contracts, migrations, observability | `mein-ship-operate` |
| Subagents, parallel tasks, multi-step plan execution, review loops, context budget, handoffs, worktrees | `mein-agent-orchestration` |
| Creating, distilling, merging, testing, or auditing `SKILL.md` and rules files | `mein-skill-authoring` |

## Common Combinations
- **New UI page / redesign:** `mein-frontend-design` + `mein-ui-interaction` + `mein-ux-writing`
- **Full-stack feature:** `mein-engineering-workflow` (+ `mein-frontend-design` if UI changes, + `mein-ship-operate` if schema/API/release)
- **Pre-launch hardening:** `web-seo-security-audit` + `mein-ship-operate`
