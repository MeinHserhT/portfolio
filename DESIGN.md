# DESIGN.md: Vo Ngoc Minh Portfolio

## Design Read

Reading this as: Bilingual (EN/VI) personal portfolio for a Technical Consultant & Web Developer (Vo Ngoc Minh), in a High-Contrast Dark Studio editorial-architectural language, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
  - **ENERGY 2 (Balanced studio authority):** Confident dark-studio presence led by architectural display typography and one calibrated Signal Vermilion accent, without loud hype gradients or sterile minimalism.
  - **RHYTHM 3 (Asymmetric, mixed compositions):** Every section below the full-bleed hero switches spatial structure to fit its actual content rather than repeating card grids.
  - **MOTION 2 (Scroll-reveal and brisk UI transitions):** Calibrated `150ms` to `240ms` `cubic-bezier(0.22, 1, 0.36, 1)` transitions and one-shot scroll reveals, fully suppressed under `prefers-reduced-motion: reduce`.
- **Theme Strategy (R-21, R-34):** High-Contrast Dark Studio is the default theme on first load, matching the technical engineering studio identity confirmed by the owner. A full Light mode toggle ships alongside it with parity contrast and instant single-frame theme switching.

---

## Palette & Verified WCAG AA Contrast

Active palette uses neutral marine-charcoal / cool-stone surfaces plus one Signal Vermilion accent (R-29). Every color pairing below was verified via `/home/antigravity/.gemini/skills/antislop-human/contrast-check.py` (0 failures across all 76 tested pairings).

### Dark Studio (Default, `.dark`)

| Token | Value | Role | Verified Contrast Ratios |
|---|---|---|---|
| `--bg` | `#0B0E11` | Primary page canvas | Base canvas |
| `--surface` | `#12171D` | Elevated editorial band / panel | Base surface |
| `--surface-subtle` | `#181F27` | Recessed control track / secondary plate | Base subtle surface |
| `--surface-hover` | `#1E2630` | Interactive surface hover fill | Base hover surface |
| `--ink` | `#F2F4F7` | Primary headings and body copy | `17.56:1` on `--bg`, `16.35:1` on `--surface`, `15.08:1` on `--surface-subtle`, `13.86:1` on `--surface-hover` |
| `--ink-secondary` | `#C4CDD6` | Supporting prose and list copy | `12.03:1` on `--bg`, `11.19:1` on `--surface`, `10.32:1` on `--surface-subtle`, `9.49:1` on `--surface-hover` |
| `--ink-muted` | `#94A1AE` | Dates, metadata, stack lines | `7.34:1` on `--bg`, `6.83:1` on `--surface`, `6.30:1` on `--surface-subtle`, `5.79:1` on `--surface-hover` |
| `--border` | `#26303B` | Structural `1px` section dividers | Non-interactive hairline divider |
| `--border-strong` | `#647586` | Interactive control borders | `4.08:1` on `--bg`, `3.80:1` on `--surface`, `3.50:1` on `--surface-subtle`, `3.22:1` on `--surface-hover` (all >= `3.0:1`) |
| `--accent` | `#E84A27` | Primary CTA fill and vermilion hairline | `5.01:1` on `--bg`, `4.67:1` on `--surface`, `4.30:1` on `--surface-subtle`, `3.96:1` on `--surface-hover` |
| `--accent-hover` | `#FF613D` | Primary CTA hover fill | `6.48:1` with `--accent-fg` |
| `--accent-fg` | `#0B0E11` | Text on `--accent` / `--accent-hover` | `5.01:1` on `--accent`, `6.48:1` on `--accent-hover` (white failed at `3.86:1` / `2.99:1`, so dark ink is required) |
| `--accent-text` | `#FF7A59` | Accent links, active nav rule, focus ring | `7.54:1` on `--bg`, `7.02:1` on `--surface`, `6.47:1` on `--surface-subtle`, `5.95:1` on `--surface-hover` |
| `--nav-scrolled` | `#0B0E11` | Scrolled sticky header surface | Opaque surface separation over scrolling content |
| `--error` | `#FF7A70` | Clipboard copy-error and alert text | `7.62:1` on `--bg`, `7.09:1` on `--surface`, `6.54:1` on `--surface-subtle`, `6.01:1` on `--surface-hover` |
| `--success` | `#52D18A` | Clipboard copy confirmation text | `9.99:1` on `--bg`, `9.30:1` on `--surface`, `8.58:1` on `--surface-subtle`, `7.89:1` on `--surface-hover` |

### Light Studio (`:root`)

| Token | Value | Role | Verified Contrast Ratios |
|---|---|---|---|
| `--bg` | `#F7F8FA` | Primary page canvas | Base canvas |
| `--surface` | `#FFFFFF` | Elevated editorial band / panel | Base surface |
| `--surface-subtle` | `#EDF0F4` | Recessed control track / secondary plate | Base subtle surface |
| `--surface-hover` | `#E4E8EE` | Interactive surface hover fill | Base hover surface |
| `--ink` | `#0E1318` | Primary headings and body copy | `17.57:1` on `--bg`, `18.67:1` on `--surface`, `16.33:1` on `--surface-subtle`, `15.18:1` on `--surface-hover` |
| `--ink-secondary` | `#2D3640` | Supporting prose and list copy | `11.53:1` on `--bg`, `12.26:1` on `--surface`, `10.72:1` on `--surface-subtle`, `9.97:1` on `--surface-hover` |
| `--ink-muted` | `#4F5B67` | Dates, metadata, stack lines | `6.53:1` on `--bg`, `6.94:1` on `--surface`, `6.07:1` on `--surface-subtle`, `5.65:1` on `--surface-hover` |
| `--border` | `#D5DCE4` | Structural `1px` section dividers | Non-interactive hairline divider |
| `--border-strong` | `#6E7B88` | Interactive control borders | `4.07:1` on `--bg`, `4.33:1` on `--surface`, `3.79:1` on `--surface-subtle`, `3.52:1` on `--surface-hover` (all >= `3.0:1`) |
| `--accent` | `#C43414` | Primary CTA fill and vermilion hairline | `5.14:1` on `--bg`, `5.46:1` on `--surface`, `4.77:1` on `--surface-subtle`, `4.44:1` on `--surface-hover` |
| `--accent-hover` | `#A4280D` | Primary CTA hover fill | `7.27:1` with `--accent-fg` |
| `--accent-fg` | `#FFFFFF` | Text on `--accent` / `--accent-hover` | `5.46:1` on `--accent`, `7.27:1` on `--accent-hover` |
| `--accent-text` | `#B82E10` | Accent links, active nav rule, focus ring | `5.75:1` on `--bg`, `6.11:1` on `--surface`, `5.35:1` on `--surface-subtle`, `4.97:1` on `--surface-hover` |
| `--nav-scrolled` | `#F7F8FA` | Scrolled sticky header surface | Opaque surface separation over scrolling content |
| `--error` | `#B42318` | Clipboard copy-error and alert text | `6.19:1` on `--bg`, `6.57:1` on `--surface`, `5.75:1` on `--surface-subtle`, `5.35:1` on `--surface-hover` |
| `--success` | `#136B3A` | Clipboard copy confirmation text | `6.19:1` on `--bg`, `6.58:1` on `--surface`, `5.76:1` on `--surface-subtle`, `5.35:1` on `--surface-hover` |

---

## Typography (2 Families, 3-Size Body Scale)

- **Display (`font-display`):** `Bricolage Grotesque` (`latin`, `vietnamese`, weights `600, 700`, loaded via `next/font/google` into `--font-bricolage`).
- **Body (`font-sans`):** `Be Vietnam Pro` (`latin`, `vietnamese`, weights `400, 500, 600`, loaded via `next/font/google` into `--font-be-vietnam`).
- **No 3rd font family:** Monospace (`JetBrains Mono`) is removed. Dates, counts, and periods use `font-variant-numeric: tabular-nums` on `Be Vietnam Pro`.
- **Strict 3-size body scale below the hero:**
  - `--text-heading: clamp(1.625rem, 2.8vw, 2.25rem)` for `<h2>` section headings (`-0.025em` tracking, `1.1` line-height).
  - `--text-body: 1rem` for `<h3>` subheadings (differentiated via `font-display font-semibold`), all body paragraphs, bullet lists, and buttons (`<= 65ch` measure).
  - `--text-sm: 0.875rem` for metadata, periods, stack lines, and navigation links. Zero text under `13px` (`0.8125rem`) above the fold.
- **Hero & Brand exemptions:** Hero `<h1>` scales boldly (`clamp(2.75rem, 6.8vw, 5.75rem)`, `-0.035em` tracking, `0.95` line-height); navbar wordmark uses `font-display font-bold text-[1.125rem] tracking-[-0.02em]`.

---

## Identity Motif & Visual Assets

- **Identity Motif:** A crisp Signal Vermilion architectural hairline (`var(--accent)`) paired with `tabular-nums` alignment for dates and counts. Used consistently as the hero anchor, section heading bar, active nav indicator, and current-role timeline marker.
- **Fluted Architectural Glass Light-Field (`components/HeroFlutedGlass.tsx`):** Progressive optical stage mounted directly over `/assets/hero-studio.webp` (`1376x768`, 16:9 WebP, instant-LCP fallback with `priority`). Renders vertical cylindrical glass flutes via WebGL2 (falling back seamlessly to WebGL1 and a matching Canvas 2D fluted reed renderer) that refract sculptural Signal Vermilion (`#E84A27` in Dark, `#C43414` in Light) and cool architectural silver/slate light across the right side while attenuating cleanly into `--bg` (`#0B0E11` / `#F7F8FA`) behind the left-aligned typography. Runs a 2.5s ease-out entrance light sweep on load before settling to 0% idle GPU, responds at 60fps to pointer/touch movement, click/tap aperture pulses, and passive scroll refraction, adapts live to Dark and Light theme toggles, and renders a single crisp static resting frame under `prefers-reduced-motion: reduce`.
- **Base Hero Artwork Fallback:** `/assets/hero-studio.webp` (`1376x768`, 16:9 WebP). Matte anodized dark slate and basalt planes emerging on the right third with a single Signal Vermilion chamfered seam light, preserving instant LCP and high-contrast left-side negative space (`>= 8.14:1` for `--ink`, `>= 5.57:1` for `--ink-secondary`) before the fluted glass canvas fades in.
- **Real Project Screenshots:** `public/assets/projects/tabflow.webp` and `public/assets/projects/xiangqi.webp` remain untouched as verifiable evidence of shipped work.

---

## Section Rhythm Map (RHYTHM 3)

1. **TopNav (`<header>`):** Single compact desktop line transparent at `y = 0`, solid `var(--nav-scrolled)` with bottom border on scroll; labeled mobile menu drawer (`Menu` / `Close`).
2. **Hero (`<main>` top, full-bleed to `y = 0`):** Full-bleed **Fluted Architectural Glass Light-Field** (`components/HeroFlutedGlass.tsx` WebGL2/WebGL1/Canvas2D progressive optical stage over the `hero-studio.webp` LCP fallback) with a 2.5s entrance sweep settling to 0% idle GPU, 60fps pointer/touch/click/scroll refraction, full Dark and Light theme parity, and a static resting frame under `prefers-reduced-motion: reduce`; paired with monumental `<h1>`, vermilion architectural hairline, short supporting line, quiet plain-text location, and single primary CTA (`#projects`), with zero eyebrow pill, pause clutter, or stat strip.
3. **Featured Work (`#projects`):** Alternating asymmetric 12-column editorial spreads (7/5 visual-left for TabFlow, reversed 5/7 visual-right for Xiangqi) with real screenshots and plain middot metadata.
4. **Capabilities (`#capabilities`):** Asymmetric 12-column sticky left title paired with a `1px`-ruled right capability ledger (no 3-column card grid, no generic icons).
5. **Project Archive (`#archive`):** Connected segmented `tablist` filter driving expandable `1px`-ruled ledger rows with smooth CSS Grid disclosure and an honest empty state.
6. **Experience & Education (`#experience`):** Elevated studio surface band with a 12-column chronological timeline (vermilion current-role marker on left, prose on right) above a divided education strip.
7. **Contact & Footer (`<footer>` top-level landmark):** Balanced 2-column (`6/6`) form-free editorial correspondence layout (left: heading and short note; right: `1px`-ruled 4-channel contact ledger for Email, GitHub, LinkedIn, Phone) above a compact single-bar colophon.

---

## Decision Log (R-31)

- **Deep marine-charcoal `#0B0E11` default canvas:** Grounds the engineering studio voice and matches the dark architectural photography while avoiding generic pure-black or neon-purple templates.
- **Single Signal Vermilion `#E84A27` / `#C43414` accent:** Provides crisp focal hierarchy for one primary action and architectural hairlines without flooding cards or icons with accent color.
- **Dark `--accent-fg: #0B0E11` and `--border-strong: #647586`:** Selected strictly by WCAG AA computation (`5.01:1` button text and `>= 3.22:1` interactive borders across every dark surface).
- **`Bricolage Grotesque` + `Be Vietnam Pro` pairing:** Both carry native Vietnamese diacritics with distinct architectural display character and clean body legibility, eliminating the 3rd monospace font.
- **Strict 3-size body scale (`--text-heading`, `--text-body`, `--text-sm`):** Keeps every section below the hero visually disciplined and relies on weight, family, and tone rather than ad-hoc sizes.
- **Tight architectural radii (`4px` controls, `8px` cards):** Reinforces crisp studio drafting geometry and prevents uniform pill-shaped AI defaults (R-11).
- **Alternating section compositions (RHYTHM 3):** Matches each section's real content shape (flagship showcase, capability ledger, filterable archive, career timeline, 2-column direct-correspondence ledger) so the page never repeats a template grid.
- **Top-level `<header>`, `<main>`, `<footer>` landmarks plus skip link:** Ensures screen-reader landmark navigation and keyboard jumping work cleanly across every breakpoint (R-32, R-39).
- **Brisk `150ms` to `240ms` explicit transitions with reduced-motion gating:** Supports MOTION 2 tactile feedback with named CSS properties only (never wildcard transitions) and respects vestibular preferences (R-19, R-39).
- **Fluted Architectural Glass Light-Field (`components/HeroFlutedGlass.tsx`, R-07, R-17, R-31):** Replaces UI-heavy hero widgets with a progressive WebGL2/WebGL1/Canvas2D architectural fluted glass optical stage over the `hero-studio.webp` instant-LCP fallback. Refractions execute a bounded 2.5s entrance sweep and settle cleanly to 0% idle GPU (zero endless loop and no pause/play chrome), wake smoothly at 60fps on pointer/touch movement, tap aperture pulses, or scroll, pause off-screen or in hidden tabs, maintain Dark and Light studio palette parity, and drop to a crisp static resting frame under `prefers-reduced-motion: reduce`.
- **Form-free 2-column editorial Contact section (C-3, R-05, R-31):** Replaces a static-site contact form and redundant email action buttons with a quiet heading/note column paired beside a `1px`-ruled 4-channel ledger (Email, GitHub, LinkedIn, Phone) so every real contact link is directly accessible without visual clutter.
- **Sakuga VFX button reactions (`lib/sakuga-vfx.ts`, `components/SakugaButton.tsx`):** Preserves the studio resting appearance of all native buttons and links (`4px` radii, vermilion primary fills, borderless nav controls) while layering spring squash/overshoot physics and cel-shaded Canvas 2D anime reactions adapted from [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) (Justin Finkelman, MIT License) in its original anime palette without manga SFX lettering. Full impact reactions (1-frame color inversion, behind-button burst, shards, corner puffs, smoke rings) run on the primary Hero and Featured Project CTAs (with a `180ms` smooth-scroll beat on `#projects`), while lighter secondary squash + edge-aware corner ticks run on utility buttons (`TopNav` language/theme/menu, floating back-to-top, archive reset filter). Explicit user clicks remain active regardless of OS reduced-motion settings, and the rAF clock stops at `0%` idle CPU/GPU once springs and particles settle.

