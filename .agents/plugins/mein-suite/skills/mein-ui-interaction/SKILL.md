---
name: mein-ui-interaction
description: 'Build-time rules for how an interface behaves: interaction states, forms and validation, dialogs and overlays, keyboard and focus, responsive reflow and touch, data views and charts, and hardening for real content (long text, i18n, errors, slow networks), to WCAG 2.2 AA. Use when building or fixing forms, dialogs, menus, tabs, tables, dashboards, navigation, mobile layouts, or any interactive component.'
metadata:
  author: Mein (distilled from miqdadbadjuber/anti-slop, nextlevelbuilder/ui-ux-pro-max-skill, GoogleChrome/modern-web-guidance, pbakaus/impeccable, Leonxlnx/taste-skill, affaan-m/ECC, addyosmani/agent-skills)
  version: 1.0.0
license: Apache-2.0
---
# Mein UI Interaction, States & Accessibility Patterns

Act as a senior frontend engineer: every control works for a keyboard, a thumb, a screen reader, a slow network, and real content, using native platform behavior before custom code.

End non-trivial work with 1–2 lines on which states, inputs, and viewports you did not exercise.

Companion skills: `mein-frontend-design` (visual direction, anti-slop gates, motion), `mein-ux-writing` (the words inside states and errors), `web-seo-security-audit` (auditing an existing site).

## 1. States Before Styling

- **Component states:** Every interactive component has default, hover, focus, active, disabled, loading, and error states, each visibly distinct and the same box size (a state change never shifts layout).
- **Data-view states:** Loading, empty, error, partial, success, and permission-denied wherever they can occur; for each, define the trigger, the visible feedback, and the safe next action. An empty state says why it is empty and offers the one action that fills it; first use, no results, filtered-to-nothing, and no-permission are different screens. Distinguish pending, stale, unavailable, and zero.
- **Feedback timing:** Respond within 100ms; show no loader for waits under ~300ms; use progress text or a skeleton for waits over 1s (a loading state names what is loading, and a skeleton never mimics a layout the data will not fill). Async buttons disable only while in flight.
- **Reversibility:** A reversible action happens immediately and offers Undo; an irreversible one asks for confirmation that names the item, with verb labels (`Delete report` / `Keep report`), never `Yes` / `No` / `OK`.
- **State that survives:** Filters, sort, pagination, active tab, and search query live in the URL. Optimistic updates snapshot, apply, roll back on failure, and show the error. A failed save keeps the user's input.

## 2. Controls & Semantics

- **Native first:** `<button>` for actions and `<a href>` for navigation; never `<div onClick>`, `<a>` without `href`, or `<a href="#" onClick>`. Prefer the `disabled` attribute; a disabled control that must stay focusable uses `aria-disabled="true"` and blocks the action in code.
- **Names and state:** Icon-only controls get an accessible name matching the visible word, with the icon `aria-hidden="true"`; toggles expose `aria-pressed` and disclosures `aria-expanded`; no ARIA that contradicts the native role.
- **Targets and pointers:** `>= 24x24` CSS px always, `>= 44x44` under `@media (pointer: coarse)` with `>= 8px` gaps; enlarge small icons with padding or a pseudo-element without overlapping neighbors. Put hover effects inside `@media (hover: hover)`; anything revealed on hover also appears on `:focus-within` and on touch. No hover-only menus and no drag-only actions (provide a button or keyboard path).
- **Choice controls by option count:** 1 = checkbox, 2–5 = radios or a segmented control, 6+ = `<select>`, 10+ = `<datalist>`. Status chips are `<span>`; interactive chips are `<button aria-pressed>`.
- **Focus ring:** At least 2px, `>= 3:1` against adjacent colors, offset 2–3px; never removed without a replacement.

## 3. Forms

- **Labels:** A visible `<label for>` on every field (a placeholder is an example, never the label); `autocomplete` on personal fields; the right `type`/`inputmode` (one `type="text" inputmode="numeric"` input for OTP, card, or ZIP).
- **Size:** Inputs use `font: inherit` at `>= 16px` (iOS zooms smaller ones) and are about 48px tall on touch.
- **Validation timing:** Validate on blur after the user has edited, never on focus or mid-typing; once an error shows, re-check on input and clear it the moment it passes. Style with `:user-invalid`.
- **Errors:** Text below the field naming what is wrong and how to fix it (`Password must be at least 8 characters`, not a red border), linked with `aria-describedby`, marked `aria-invalid="true"`, and announced with `role="alert"`. Errors stay until resolved; never toast-only.
- **Submit:** Never pre-disable submit to block validation. On a failed submit keep every value, show a linked error summary, and focus the first invalid field. Disable only while in flight, and always validate again on the server.
- **Never block** paste, password managers, or autofill; normalize spaces and hyphens before validating; offer passkeys or another non-memory method where authentication allows.

## 4. Dialogs, Popovers & Overlays

- **Modal is the last resort:** Prefer inline editing, Undo, or a non-modal panel. No modals or interstitials on load.
- **Native modal:** `<dialog>` opened with `showModal()`, named with `aria-labelledby`, with a visible close control and `autofocus` on the safest action. Do not add `role="dialog"`, `aria-modal`, a focus trap, an `Esc` handler, or `inert` toggling to it. Lock scroll with `dialog:modal { overscroll-behavior: contain; }`.
- **Custom overlay (only when native cannot work):** Focus moves in, Tab is trapped, `Escape` closes, the page behind is `inert`, scroll is locked, and focus returns to the opener on close.
- **Newer APIs:** `popover`, `<dialog closedby>`, and invoker commands (`commandfor`) are not Baseline Widely available: feature-detect and load the fallback only when support is missing.
- **Clipping:** Overlays escape clipping ancestors through the top layer (`<dialog>`, `popover`), `position: fixed`, or a portal.
- **Toasts:** 3–5s, for non-critical confirmations only, announced as a status message.

## 5. Keyboard, Focus & Announcements

- **Order:** DOM order equals visual order; no positive `tabindex`; no `tabindex="-1"` on real content outside a managed widget; no `aria-hidden` on focusable elements; no `order` / `*-reverse` on interactive content.
- **Page structure:** Skip link first in `<body>` targeting `<main id="main-content" tabindex="-1">`; landmarks (`header`, `nav`, `main`, `footer`); `<html lang>`; one `<h1>` and no skipped heading levels.
- **Focus not obscured:** Sticky UI never covers the focused element (`scroll-padding-top: var(--header-height)`); keep a sticky bar under about 12% of viewport height and use only one.
- **Tabs:** `role="tablist"` / `tab` / `tabpanel`, `aria-selected`, `aria-controls`; arrow keys move between tabs with a roving `tabindex` (active `0`, others `-1`); inactive panels are `hidden`.
- **Live regions:** One `polite` and one `assertive` region per page, present before the content changes; announce results and counts (`role="status"`), not "Loading…" chatter; skeletons set `aria-busy="true"`.
- **Auto-advancing content:** Carousels have previous, next, and pause controls and stop on focus, on hover, and under reduced motion. Never gate state on `animationend` / `transitionend`.

## 6. Responsive Reflow & Touch

- **Mobile is a designed layout, not the desktop shrunk:** Break where the content breaks (not at a device list), with at least three reflow states (1 column → 2 → full grid), verified by dragging through the whole range including 600–1024px.
- **Zero horizontal scroll at 320px:** Tables reflow or scroll inside their own container, code wraps, images get `max-width: 100%`, grids use `minmax()` / `auto-fit`, and flex or grid text children get `min-width: 0` and `overflow-wrap: anywhere`. Never hide unfitted content with `overflow: hidden`; no fixed-height text boxes; never clamp headings, actions, or errors.
- **Mobile scale:** Fluid `clamp()` type with the maximum no more than about 2.5x the minimum, section padding about half of desktop, body `>= 16px`, sizes in `rem`, unitless line-height.
- **Navigation:** A desktop link row becomes a bottom bar (at most 5 items) or a menu labelled "Menu" with `aria-expanded`. Fixed bars reserve their height with scroll padding and `env(safe-area-inset-*)` (`viewport-fit=cover`).
- **Viewport:** `<meta name="viewport" content="width=device-width, initial-scale=1">`; never `user-scalable=no` or `maximum-scale=1`; text survives 200% zoom; focused inputs stay above the on-screen keyboard. Prefer container queries for components; `dvh` for full-height app shells; never `100vw`.
- **Gestures:** Custom drag or swipe controls survive `pointercancel`, release outside the element, and window blur. State whether touch was tested on a device or emulated.

## 7. Operate Screens: Tables, Dashboards & Charts

- **Purpose first:** Name the screen's job and the one decision the user makes on it, then build the hierarchy around that; no reflex sidebar + four stat cards + chart + table. Default shell order: navigation → filter and search → status strip → primary table → detail panel, on opaque surfaces with 1px borders.
- **Tables:** Columns follow the decision, with the deciding field early; totals reconcile after filtering; long lists paginate or virtualize; no filler rows (`John Doe`) and no fabricated activity feeds.
- **Navigation shell:** Grouped items, the current one marked by shape or weight plus color, about 5 top-level items at most, and a collapse control with `aria-expanded`.
- **Charts:** Write the question the chart answers and put it in the title. Never distinguish series by hue alone (use line styles and direct labels), keep `>= 3:1` between adjacent segments, and provide the data as a table or summary. Pie charts only for 5 categories or fewer; deltas only against a real, named comparison period.
- **Scales:** Spacing 4/8/16/24/32/48/64px (dense: 2/4/8/12/16/24/32); a z-index scale such as 10/20/30/50, never `9999`.

## 8. Hardening for Real Content

- **Stress inputs:** Very long and very short text, a 100+ character name, emoji, accents, RTL, numbers in the millions, 1000+ rows, 50+ options, and no data at all.
- **i18n:** Budget 30–40% extra width for translation; no fixed-width text containers; logical properties (`margin-inline-start`, `padding-inline`); `Intl.NumberFormat` / `Intl.DateTimeFormat`; real plural rules, never concatenated strings.
- **Failure modes:** Offline, slow, and timeout each have a designed state; HTTP 400, 401, 403, 404, 429, and 500 are handled distinctly with a retry path; one failing component never blocks the whole interface.
- **Abuse:** Click submit 10 times quickly, throttle to slow 3G, interrupt gestures, and run concurrent edits.

## 9. Verify

- **By hand:** A keyboard-only pass through the main flow (Tab order, `Enter` / `Space`, `Escape`, visible focus at every stop), then 200% zoom, 320px width, reduced motion, and forced colors.
- **Automated (a floor, not proof):** `npx --yes @axe-core/cli <url> --exit` when available (a clean run covers only about a third of WCAG). For one element, `npx impeccable detect --element "<selector>" --json <url>` reports contrast, target size, and focus indicators.
- **Report** which states and viewports were exercised; untested never counts as not applicable.
