# DESIGN.md: Vo Ngoc Minh Portfolio

## Design Read

Reading this as: Bilingual (EN/VI) personal portfolio for a Technical Consultant & Web Developer (Vo Ngoc Minh), in a High-Contrast Dark Studio editorial-architectural language, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
  - **ENERGY 2 (Balanced studio authority):** Confident dark-studio presence led by architectural display typography and one calibrated Signal Vermilion accent, without loud hype gradients or sterile minimalism.
  - **RHYTHM 3 (Asymmetric, mixed compositions):** Every section below the full-bleed hero switches spatial structure to fit its actual content rather than repeating card grids.
  - **MOTION 2 (Scroll-reveal and brisk UI transitions):** Calibrated `150ms` to `240ms` `cubic-bezier(0.22, 1, 0.36, 1)` transitions and one-shot scroll reveals, fully suppressed under `prefers-reduced-motion: reduce`.
- **Theme Strategy:** High-Contrast Dark Studio is the default theme on first load, matching the technical engineering studio identity confirmed by the owner. A full Light mode toggle ships alongside it with parity contrast and instant single-frame theme switching.

---

## Palette & Verified WCAG AA Contrast

Active palette uses neutral marine-charcoal / cool-stone surfaces plus one Signal Vermilion accent. Every color pairing below was verified against WCAG AA contrast requirements (0 failures across all 76 tested pairings).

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
- **Badminton Ready-to-Strike ASCII Wake (`components/ASCIIWake.tsx`, `lib/hero-badminton-field.ts`):** Interactive Canvas 2D monochrome halftone-to-ASCII optical stage integrating [Bencho's AsciiWake](https://bencho.dev/blocks/ascii-wake) mechanics (Lorenzo Cabra, MIT License) directly over the hero canvas `bg-[var(--bg)]` so the `<h1>` resolves as an instant LCP without a raster hero backdrop or scrim stack. Draws an original waist-up upper-body badminton overhead preparation silhouette from a compact `320x324` (`80:81`) 5-bit procedural 3D sculpted directional studio tonal field (broad V-taper athletic torso clearly wearing a flared short-sleeve crew-neck jersey with protruding sleeve cuffs, diagonal jersey drape folds, and a billowy waist hem with zero shorts or legs, upturned 3/4 facial profile with swept-back hair tracking the shuttlecock, muscular extended non-racket arm emerging past the left sleeve cuff with an articulated open aiming hand, muscular cocked racket arm with flexed bicep and forearm gripping a protruding butt-cap and straight-shaft 3/4-perspective isometric hollow racket hoop with triangular T-joint and subtle string-bed sheen, upper-left studio key and rim lighting, and an elevated compact realistic shuttlecock placed clearly higher than the racket face with a smooth hemispherical cork tip, tight dark collar tape band, and a crisp straight-walled geometric conical feather skirt with flat open cone rim, radiating ribs, and cross-lacing cue) on Bencho's odd-row staggered halftone screen (`7.6px` desktop / `5.1px` mobile monospace size, `cw = 0.62 * size`, `ch = 0.82 * size`, zero additional webfont downloads). Uses `.asc` / `.asc-canvas` styles mapped directly to `--ink`, renders monochrome halftone dots (`dot * Math.sqrt(m)`) waking into Bencho's full `@ -> % -> # -> * -> + -> = -> - -> : -> dot` cooling trail (`reach = 60`, `trail = 1.2s`, `COLD = 0.04`) with `14px` desktop / `9px` mobile magnetic cursor pull (`14 * lean * f * f`, `pull = 40`) and `cursor: pointer` hover affordance (`data-asc-hover="true"`). Reserves Signal Vermilion exclusively for the shuttlecock (`--accent`: `#E84A27` Dark / `#C43414` Light, using sculpted accent density and a stricter `0.42` edge alpha threshold so the cork, tight collar band, straight diverging cone walls, and flat open feather rim read crisply) and expanding `RING_S = 2.2s` click/tap shockwave crests (`#FF6E4A` Dark / `--accent` Light when `ringH > 0.24`). Runs inside `min-h-svh` (`justify-end` on mobile, `lg:justify-center lg:pt-36 lg:pb-10` on desktop) with desktop right-edge alignment flush to the `max-w-[1160px]` content grid, live `#hero-heading` right-edge clearance (`>= 24px`) across EN/VI language switches and font loads, live `>= 44px` clearance above the primary CTA, mobile/tablet heading clearance (`>= 32px`), live Dark/Light polarity inversion (print-inverted density on light paper with preserved dark racket rims and subtle string-bed dots), `TopNav` and interactive-control clearance, off-screen/hidden-tab suspension, `0%` idle CPU/GPU settle (rAF halts completely at rest), and explicit hover/click ASCII wake remaining active under `prefers-reduced-motion: reduce` with `pull = 0` so characters swap cleanly in place without spatial motion.
- **Real Project Screenshots:** `public/assets/projects/tabflow.webp` and `public/assets/projects/xiangqi.webp` remain untouched as verifiable evidence of shipped work.

---

## Section Rhythm Map (RHYTHM 3)

1. **TopNav (`<header>`):** Single compact desktop line transparent at `y = 0`, solid `var(--nav-scrolled)` with bottom border on scroll; labeled mobile menu drawer (`Menu` / `Close`).
2. **Hero (`<main>` top, full-bleed to `y = 0`, `min-h-svh`, `justify-end lg:justify-center lg:pt-36 lg:pb-10`):** Full-bleed **Badminton Ready-to-Strike ASCII Wake** (`components/ASCIIWake.tsx`, `lib/hero-badminton-field.ts`) rendering an original `320x324` (`80:81`) 5-bit procedural 3D directional-lit upper-body (waist-up) badminton preparation silhouette (`7.6px` desktop / `5.1px` mobile Bencho staggered halftone grid, muscular build clearly wearing a flared short-sleeve crew-neck jersey with diagonal folds and billowy waist hem, articulated open aiming hand, 3/4 upturned facial profile with swept-back hair, angled 3/4 isometric hollow racket with subtle string-bed sheen and protruding butt-cap, plus an elevated straight-walled conical feathered shuttlecock above the racket face) directly over `var(--bg)` with desktop right-edge grid alignment, live `>= 24px` `#hero-heading` right-edge clearance, `>= 44px` CTA clearance, and `>= 32px` mobile/tablet heading clearance (monochrome `--ink` halftone dots waking into Bencho's full `@ -> # -> + -> = -> - -> : -> dot` cooling trail with `14px` desktop / `9px` mobile magnetic pull, `cursor: pointer` hover feedback, and Signal Vermilion reserved for the sculpted shuttlecock and `2.2s` expanding `#FF6E4A` / `--accent` shockwave crests), live Dark/Light polarity inversion, `0%` idle CPU/GPU settle, and explicit hover/click wake active under `prefers-reduced-motion: reduce` with `pull = 0`; paired with monumental `<h1>`, vermilion architectural hairline, `max-w-[52ch]` supporting line, clean metadata (single-line desktop, trailing-middot-free two-line mobile), and single primary CTA (`#projects`), with zero eyebrow pill, pause clutter, or stat strip.
3. **Featured Work (`#projects`):** Alternating asymmetric 12-column editorial spreads (7/5 visual-left for TabFlow, reversed 5/7 visual-right for Xiangqi) with real screenshots and plain middot metadata.
4. **Capabilities (`#capabilities`):** Asymmetric 12-column sticky left title paired with a `1px`-ruled right capability ledger (no 3-column card grid, no generic icons).
5. **Project Archive (`#archive`):** Connected segmented `tablist` filter driving expandable `1px`-ruled ledger rows with smooth CSS Grid disclosure and an honest empty state.
6. **Experience & Education (`#experience`):** Elevated studio surface band with a 12-column chronological timeline (vermilion current-role marker on left, prose on right) above a divided education strip.
7. **Contact & Footer (`<footer>` top-level landmark):** Balanced 2-column (`6/6`) form-free editorial correspondence layout (left: heading and short note; right: `1px`-ruled 4-channel contact ledger for Email, GitHub, LinkedIn, Phone) above a compact single-bar colophon.

---

## Decision Log

- **Deep marine-charcoal `#0B0E11` default canvas:** Grounds the engineering studio voice while avoiding generic pure-black or neon-purple templates.
- **Single Signal Vermilion `#E84A27` / `#C43414` accent:** Provides crisp focal hierarchy for one primary action and architectural hairlines without flooding cards or icons with accent color.
- **Dark `--accent-fg: #0B0E11` and `--border-strong: #647586`:** Selected strictly by WCAG AA computation (`5.01:1` button text and `>= 3.22:1` interactive borders across every dark surface).
- **`Bricolage Grotesque` + `Be Vietnam Pro` pairing:** Both carry native Vietnamese diacritics with distinct architectural display character and clean body legibility, eliminating the 3rd monospace font.
- **Strict 3-size body scale (`--text-heading`, `--text-body`, `--text-sm`):** Keeps every section below the hero visually disciplined and relies on weight, family, and tone rather than ad-hoc sizes.
- **Tight architectural radii (`4px` controls, `8px` cards):** Reinforces crisp studio drafting geometry and prevents uniform pill-shaped defaults.
- **Alternating section compositions (RHYTHM 3):** Matches each section's real content shape (flagship showcase, capability ledger, filterable archive, career timeline, 2-column direct-correspondence ledger) so the page never repeats a template grid.
- **Top-level `<header>`, `<main>`, `<footer>` landmarks plus skip link:** Ensures screen-reader landmark navigation and keyboard jumping work cleanly across every breakpoint.
- **Brisk `150ms` to `240ms` explicit transitions with reduced-motion gating:** Supports MOTION 2 tactile feedback with named CSS properties only (never wildcard transitions) and respects vestibular preferences.
- **Badminton Ready-to-Strike ASCII Wake (`components/ASCIIWake.tsx`, `lib/hero-badminton-field.ts`):** Replaces static hero imagery and shader backdrops with a faithful Canvas 2D integration of [Bencho's AsciiWake](https://bencho.dev/blocks/ascii-wake) (Lorenzo Cabra, MIT License) driving an original `320x324` (`80:81`) 5-bit procedural 3D directional-lit waist-up upper-body badminton preparation silhouette (`7.6px` desktop / `5.1px` mobile Bencho proportions, muscular build clearly wearing a flared short-sleeve crew-neck jersey with protruding sleeve cuffs, diagonal drape folds, and billowy waist hem, upturned 3/4 facial profile with swept-back hair, muscular extended arm with articulated open aiming hand, muscular cocked arm holding an angled 3/4 isometric hollow racket with triangular T-joint, subtle string-bed sheen, and protruding butt-cap, plus an elevated straight-walled conical feathered shuttlecock with flat open rim and tight dark collar band above the racket face) inside `min-h-svh` (`justify-end` on mobile, `lg:justify-center lg:pt-36 lg:pb-10` on desktop) directly over `var(--bg)` for instant `<h1>` LCP. Maps `.asc` / `.asc-canvas` directly to `--ink`, snaps the desktop figure flush to the `max-w-[1160px]` right edge with live `#hero-heading` right-edge clearance (`>= 24px`) and live `>= 44px` clearance above the CTA (plus `>= 32px` heading clearance below desktop), delivers Bencho's signature full `@ -> # -> + -> = -> - -> : -> dot` cooling trail (`COLD = 0.04`, `trail = 1.2s`), `14px` desktop / `9px` mobile magnetic pull (`14 * lean * f * f`), and `cursor: pointer` hover affordance (`data-asc-hover="true"`), reserves Signal Vermilion exclusively for the sculpted shuttlecock (modulated cork-to-feather density with `0.42` edge alpha cutoff) and expanding `2.2s` shockwave crests (`#FF6E4A` Dark, `--accent` Light when `ringH > 0.24`), maintains live Dark/Light polarity inversion via `getComputedStyle(canvas).color` (preserving crisp dark racket rims and subtle string-bed dots on light paper), settles cleanly to `0%` idle CPU/GPU (zero endless loop and no pause/play chrome), pauses off-screen or in hidden tabs, and keeps explicit hover/click character wake responsive under `prefers-reduced-motion: reduce` with `pull = 0` so glyphs swap in place without spatial displacement.
- **Form-free 2-column editorial Contact section:** Replaces a static-site contact form and redundant email action buttons with a quiet heading/note column paired beside a `1px`-ruled 4-channel ledger (Email, GitHub, LinkedIn, Phone) so every real contact link is directly accessible without visual clutter.
- **Sakuga VFX button reactions (`lib/sakuga-vfx.ts`, `components/SakugaButton.tsx`):** Preserves the studio resting appearance of all native buttons and links (`4px` radii, vermilion primary fills, borderless nav controls) while layering spring squash/overshoot physics and cel-shaded Canvas 2D anime reactions adapted from [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) (Justin Finkelman, MIT License) in its original anime palette without manga SFX lettering. Full impact reactions (1-frame color inversion, behind-button burst, shards, corner puffs, smoke rings) run on the primary Hero and Featured Project CTAs (with a `180ms` smooth-scroll beat on `#projects`), while lighter secondary squash + edge-aware corner ticks run on utility buttons (`TopNav` language/theme/menu, floating back-to-top, archive reset filter). Explicit user clicks remain active regardless of OS reduced-motion settings, and the rAF clock stops at `0%` idle CPU/GPU once springs and particles settle.

