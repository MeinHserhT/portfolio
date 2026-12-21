---
name: mein-skill-authoring
description: 'Rules for writing, distilling, merging, testing, and maintaining agent skill files, rules files (AGENTS.md, GEMINI.md, CLAUDE.md), and prompts. Use when creating or editing a SKILL.md, merging upstream skills into an existing one, auditing a skill set for overlap or staleness, or deciding whether guidance belongs in a skill, a rules file, or a script.'
metadata:
  author: Mein (distilled from obra/superpowers writing-skills, mattpocock/skills writing-for-agents, addyosmani/agent-skills skill-anatomy and evals, affaan-m/ECC skill-stocktake and rules-distill, miqdadbadjuber/anti-slop, Antigravity customization docs)
  version: 1.0.0
license: Apache-2.0
---
# Mein Skill Authoring & Distillation

Act as an editor for an agent reader: every line must change what the agent does, and every cited command must still be true.

End with 1–2 lines: which claims you did not verify against their source, and whether the skill was tested on an agent.

## 1. Skill, Rule, Script, or Nothing

- **When a skill earns its place:** A non-obvious, reusable procedure the agent would get wrong without it. Not for one-offs, well-documented standard practice, or anything the agent can find by looking: record only the unwritten convention, the reason behind a choice, and the gotcha no config confesses.
- **Search first:** A focused edit to an existing skill beats a new directory; behavior that can be composed from existing skills gets no new skill.
- **Pick the surface:** Rules file (`AGENTS.md` / `GEMINI.md`) for always-on project conventions, stated as principles (anything that applies in one session out of ten costs context in the other nine). Skill for on-demand workflows with commands and examples. Script, lint rule, hook, or CI job for anything mechanical: if a regex or validator can enforce it, automate it; a script costs no context, only its output does.
- **Antigravity specifics:** Workspace skills live in `.agents/skills/<name>/SKILL.md`, global ones under `~/.gemini/config/`, and the workspace wins a name clash. Only `name` and `description` are loaded until a skill is activated. Each rules file is capped at 24,000 bytes.

## 2. Frontmatter

- **`name`:** Lowercase letters, digits, and hyphens; matches the directory; at most 64 characters. A published name is a compatibility identifier, so do not rename casually.
- **`description`:** Third person, at most 1,024 characters (aim well under 500). Say what the skill is for, then concrete `Use when…` triggers in the words a user would type. Never summarize the workflow: an agent may follow the description instead of reading the body. Write it as an inline or folded (`>-`) scalar, never a literal `|` block.
- **Keys:** Keep top-level keys to `name`, `description`, `license`, and `metadata`; put `author`, `version`, and vendor-specific keys under `metadata`, since some validators reject anything else.

## 3. Size & Structure

- **Budget:** An on-demand skill stays under 20,000 bytes and 500 lines (`wc -c`, `wc -l`); anything loaded every session stays under about 500 words.
- **Progressive disclosure:** Inline what every branch needs; push behind a pointer what only some branches reach. Move reference material of 100+ lines into `references/` (one level deep, with a table of contents), keep inline code under about 50 lines, and move deterministic steps into `scripts/` invoked through an interpreter.
- **Order:** Role and outcome first, then the process, verification last. Every step ends on a completion criterion the agent can check.

## 4. Wording

- **State the target positively** ("write one-line comments") so the banned behavior is never spoken; keep a prohibition only as a hard guardrail, paired with its positive target.
- **Match the form to the failure:** A rule skipped under pressure gets a prohibition plus the rationalizations it must resist; wrong-shaped output gets a recipe or template; an omitted element gets a required slot; conditional behavior gets "when X, do Y" on an observable condition.
- **No nuance clauses:** "Don't X unless it matters" reopens the negotiation. Give one default with a named escape hatch.
- **Specific and checkable:** "Run `npm test`" beats "verify the tests". Use numbers, thresholds, and exact commands; one term per concept throughout; one excellent example rather than several mediocre ones. Tables for reference, numbered lists for linear steps, flowcharts only for non-obvious branching.
- **Cut no-ops:** Delete any whole sentence that would not change the agent's behavior versus its default, including general coding advice. Keep the text model-neutral: no model names, versions, private tool names, or time-sensitive statements. No `TODO`, `WIP`, or `proposed` in a file that ships.

## 5. Distilling & Merging Upstream Sources

- **Read the source as it is today:** Upstream projects rename commands and change numbers, so read the current files rather than relying on memory. Copy every command, flag, file name, and threshold character for character, and check behavior claims against the vendor's current documentation or the primary standard.
- **One source of truth per meaning:** Merge overlapping rules into one line ("already covered" counts even when worded differently). Never duplicate content between skills; name the companion skill instead.
- **Port the idea, not the packaging:** Adapt to local conventions and strip upstream branding, harness-specific tool names, and dependency assumptions. Mark anything that needs an upstream tool as optional ("when installed").
- **Never change policy silently:** Separate factual corrections (a renamed command, a wrong threshold) from policy differences (how strict to be). Apply the first; list the second and let the owner decide. Settle wording disputes by running the skill on an agent, not by debate.
- **Record provenance:** Credit sources in `metadata.author`, bump `metadata.version` on every change, and say which statements you could not trace to a source.

## 6. Test Before Trusting

- **Baseline first:** Run the task in a fresh context without the skill, then with it. If the baseline does not show the failure, there is nothing to fix; if agents already succeed without a piece of guidance, prune it.
- **Trigger test:** At least 3 prompts that should activate the skill and 2 that should not, worded differently from the description. Descriptions that heavily overlap a sibling skill cause misfires.
- **Behavior test:** 3 or more scenarios. For discipline rules add pressure (time, sunk cost, authority), record the agent's rationalizations verbatim, and close each loophole in the text. Activation is stochastic, so run 5+ repetitions per variant and read every flagged run.
- **Re-test after every edit,** including small wording changes.

## 7. Maintain

- **Audit after adding skills or on a schedule:** For each skill check overlap with other skills and with the rules file, freshness of tool names, CLI flags, and APIs, and whether it is actually used. Verdict: `Keep` / `Improve` / `Update` / `Retire` / `Merge into <name>` (a merge names the target and the content to move). Missing usage data is never evidence for retiring, and retiring or deleting needs the owner's confirmation.
- **Fight sediment:** Without pruning, a skill only accumulates. Point flag detail to `--help` instead of copying it, and replace superseded advice rather than layering new rules on top.

## 8. Rules Files & Agent Prompts

- **Rules files** hold principles and project facts, link rather than restate, and stay small enough to load every session; commands and examples live in skills.
- **Briefs and prompts for other agents** follow the same wording rules; see `mein-agent-orchestration` for what a brief must contain.
