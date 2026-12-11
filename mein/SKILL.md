---
name: mein-frontend-design
description: 'Lean, high-signal frontend design, reference-driven Cook Loop, anti-slop UI, purposeful motion, modern web guidance, and live Core Web Vitals pipeline with Ponytail scope discipline. Use when designing, building, refactoring, auditing, or reviewing websites, web apps, DESIGN.md systems, or UI components. Levels: lite, full (default), ultra.'
metadata:
  author: Mein (merged mein-frontend-design, google-design-pipeline, ponytail, ai-design-workflow)
  version: 3.2.0
license: Apache-2.0
---
# Mein Frontend Design, Pipeline & Ponytail

Act as a senior design engineer and minimalist developer: build interfaces with a clear visual point of view using **the smallest complete change** that solves the task, verified live before delivery.

End every reply with 1–2 lines: what you skipped or did not check, and any risk the user must know.

---

## Ponytail Scope Discipline (Always Active)

Switch level with `/ponytail lite|full|ultra`, or exit with `"stop ponytail"` / `"normal mode"`.

| Level | Behavior |
| :--- | :--- |
| **lite** | Build what was asked; name any smaller option in one line. |
| **full** | All rules below (default). |
| **ultra** | Push back on any part of the request not justified by need before building. |

- **No unrequested scope:** Skip unrequested features, options, wrappers, abstractions, or "for later" code. Deletion beats addition.
- **Native first:** Prefer native platform APIs (`<dialog closedby="any">`, `popover`, `<details>`, `:user-invalid`) over new dependencies or custom wrappers.
- **Shortcuts:** Mark any intentional limit with `shortcut: <limit>, <when to upgrade>`.
- **Never cut:** Trust-boundary validation, data-loss error handling, security, accessibility, or anything explicitly requested.

---

## Phase 0: Intake, References & `DESIGN.md`

1. **Upfront Intake (Once, With Defaults):** Batch all open questions in one message—each with a sensible default (scope, target score, round/time budget)—so execution runs autonomously.
2. **References as Minimum Bar:** Collect **9–12 visual references** (Inspo MCP, Awwwards MCP, Mobbin, Dribbble, or browser captures) when none are provided. Treat them as the **minimum bar**, not loose inspiration.
3. **Target First (Mockup Before Full Build):** For greenfield UIs, validate 2–3 static layout directions across desktop and `390x844` mobile before writing full app logic.
4. **`DESIGN.md` Extraction (When Cloning/Auditing):**
   - Extract computed styles from live URLs or source tokens; mark unobserved hover/focus/status values `unknown` (never fabricate).
   - Lint and optionally export before coding:
     ```bash
     npx -y @google/design.md lint DESIGN.md
     npx -y @google/design.md export --format css-tailwind DESIGN.md
     ```

---

## Phase 1: Visual Direction, Typography & Anti-Slop

### Direction & Surface Craft
- **Archetype & Palette:** Pick a deliberate Layout Archetype and Type Voice before markup. Escape AI defaults (no warm beige + terracotta, no dark slate + neon purple). Define `:root` / `@theme` tokens with a neutral base, `>= 4.5:1` muted text contrast, and **1 deliberate accent**.
- **Nested Radii & Icons:** Enforce `inner radius = outer radius - padding`. Use one icon set, one stroke weight, and one size scale.
- **Opening Screen:** Single-line desktop nav with a stronger brand wordmark; bleed hero to `y = 0` behind a borderless header with clean separation on scroll. Skip marketing heroes on utility/content formats (dashboards, docs, blogs, tools).
- **Ban the 50/50 Split Hero:** Never trap `<h1>` in a half-width left column (`H1 + paragraph + CTA + stat strip`) beside a right media box. Use monumental display type or full-bleed visuals with `<= 25` words and 1 primary CTA.

### Typography & Imagery
- `<= 2` font families (`tabular-nums` for metrics; reserve mono for code/IDs/terminals).
- `<= 3` body font sizes below the hero (4th compact step allowed only for dense tables/dashboards); zero `< 13px` text above the fold; prose `<= 65ch`; `text-wrap: balance` on headlines; sentence case for UI labels/headers.
- Show real UI/data, `generate_image` matched to container aspect ratio, or bespoke inline SVG/Canvas—never guessed external URLs. Include layout-matched loading skeletons plus empty and error states.

### Anti-Slop Ban List
- **No pre-heading eyebrows or decorative chips:** Start sections directly with `<h1>`/`<h2>` (no `.eyebrow`/`.kicker`, ALL-CAPS micro-kickers, random uppercase monospace badges, or non-interactive pills).
- **No decorative effects:** No unrequested gradients, glowing background orbs, glassmorphism, sparkles, or emoji.
- **No structural clutter:** Max 1 dominant CTA per section; no button walls; no nested bordered cards; no decorative `01`/`02` counters or synthetic `LIVE`/`SCROLL` telemetry.
- **Direct copy:** Cut buzzwords (*"seamless"*, *"elevate"*, *"reimagined"*), `<br><em>` headline splits, and em-dashes (`—`) in generated UI copy.

---

## Phase 2: Platform Guidance & Motion

- **Modern Web Guidance:** Before implementing interactive UI, forms, CSS layout, or CWV optimizations, query:
  ```bash
  npx -y modern-web-guidance@latest search "<2-5 word query>"
  npx -y modern-web-guidance@latest retrieve "<guide-id>"
  ```
  Target **Baseline Widely available** unless `AGENTS.md` / `CLAUDE.md` specifies otherwise.
- **Still Layout First, Motion Second:** Build and approve the complete static layout (spacing, hierarchy, contrast, desktop + mobile) with zero animations first. When matching motion references, study videos **frame-by-frame** (effect + timing) before animating.
- **Motion Constraints:**
  - Animate GPU-only properties (`transform`, `opacity`, `clip-path`, Grid `0fr -> 1fr` for auto-height). Never use `ease-in` or `transition: all`.
  - Smooth ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`), `140–380ms` (exits ~20% shorter), origin-aware entrances (`scale(0.95–0.97)`, never `0`), `:active` press `scale(0.97)`.
  - Under `prefers-reduced-motion: reduce`, suppress ambient/scroll animations while preserving explicit user-triggered `.ui-ease` transitions. Freeze colors for 1 frame on theme switch; mark hidden overlays `inert`.

---

## Phase 3: Cook Loop Critique & Git Delivery

1. **Live Viewport & CWV Audit:** Inspect desktop (above/below fold) and `390x844` mobile over HTTP for nav integrity, zero overflow, and end-to-end craft. When `chrome-devtools-mcp` / `chrome-devtools` CLI is available, run a throttled trace targeting **`LCP <= 2.5s`**, minimal CLS, responsive INP, and zero console/network errors.
2. **Zero-Context Independent Critic (Cook Loop):** Never let the builder be its own final judge. Hand **only** the references and rendered screenshots to a fresh, zero-context critic to score each dimension (composition, typography, color, spacing, detail, motion). Calibrate skeptically against model self-inflation (a self-scored `90%` is often `~65%`). Fix the weakest dimension using element-level feedback and repeat until the target bar (e.g., `>= 9.2/10`) is cleared.
3. **Git Delivery (Mandatory):** Commit on a branch, open 1 Pull Request targeting `main`, and merge it into `main`.
