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
- **Interactive 4-Object ASCII Wake (`components/ASCIIWake.tsx`, `lib/hero-field-codec.ts`, `lib/hero-field-motion.ts`, `lib/hero-fields.ts`, `lib/hero-wave.ts`, `lib/hero-{badminton,coding,cycling,coffee}-field.ts`):** Interactive Canvas 2D monochrome halftone-to-ASCII optical stage integrating [Bencho's AsciiWake](https://bencho.dev/blocks/ascii-wake) mechanics (Lorenzo Cabra, MIT License) directly over the hero canvas `bg-[var(--bg)]` so the `<h1>` resolves as an instant LCP without a raster hero backdrop or scrim stack. Cycles through 4 pure 3D studio-lit objects (zero human silhouettes) encoded as `320x324` (`80:81`) 5-bit procedural directional-lit fields sharing the RLE decoder and zero-allocation bilinear sampler codec in `lib/hero-field-codec.ts`, driven by continuous editorial living motion in `lib/hero-field-motion.ts`: **Badminton** (default on load — angled racket with a bouncing Signal Vermilion fluted shuttlecock), **Coding** (3/4 laptop with typing/scrolling Signal Vermilion code and blinking cursor), **Cycling** (road bicycle with Signal Vermilion frame, spinning wheels/crank, and airflow streaks), and **Coffee** (Vietnamese Phin drip coffee: saucer, low glass with handle, phin, Signal Vermilion brewed pool, falling drops, surface ripple, and curling steam wisps). Clicking or tapping the object region (`data-asc-hover="true"` / `cursor: pointer`, clean `<= 8px` tap slop without text selection or interactive-control capture) triggers a non-repeating shuffle-bag switch (`pickNextHeroField`) via a unified `~1.05s` **Organic Signal Vermilion Wave Morph** (`WAVE_MORPH_DURATION = 1.05s`, single wave with no overlapping click ring) radiating from the click/tap coordinate. Its subtle azimuthally modulated organic wavefront contour (`lib/hero-wave.ts`) stays synced 1:1 across live incoming-object evaluation, `smoothstep` mask blending (`34px` desktop / `24px` mobile band), Signal Vermilion crest glow, subtle radial dot/glyph crest displacement (`6.5px` desktop / `4.2px` mobile, disabled under `prefers-reduced-motion: reduce`), wake-heat injection (`0.78`) into newly swept cells so they shimmer through `@ -> % -> # -> * -> + -> = -> - -> : -> dot`, reusable `PoseGridBuffers` swapping on completion, and exact organic mid-morph state baking seamlessly on rapid multi-clicks. Off-object hero presses fire the decorative `RING_S = 2.2s` expanding ring (sharing the subtle organic contour) without switching poses. Preserves Bencho's odd-row staggered halftone screen (`7.6px` desktop / `5.1px` mobile monospace size, `cw = 0.62 * size`, `ch = 0.82 * size`, zero extra webfont downloads), `14px` desktop / `9px` mobile magnetic pull (`pull = 40`), zero extra UI chrome, live `#hero-heading` (`>= 24px`), CTA (`>= 44px`), and mobile/tablet heading (`>= 32px`) clearances, live Dark/Light polarity inversion (re-toning the cached motion bases, active/target grids, and any active morph's `fromMask`), `TopNav` clearance, clean `rAF` suspension when off-screen (`IntersectionObserver`) or on hidden tabs (`visibilitychange`), and `prefers-reduced-motion: reduce` support (calm `0.45×` living loop, `pull = 0`, `push = 0`, instant pose swap with subtle ring, and no wave morph).
- **Real Project Screenshots:** `public/assets/projects/tabflow.webp` and `public/assets/projects/xiangqi.webp` remain untouched as verifiable evidence of shipped work.

---

## Section Rhythm Map (RHYTHM 3)

1. **TopNav (`<header>`):** Single compact desktop line transparent at `y = 0`, solid `var(--nav-scrolled)` with bottom border on scroll; labeled mobile menu drawer (`Menu` / `Close`).
2. **Hero (`<main>` top, full-bleed to `y = 0`, `min-h-svh`, `justify-end lg:justify-center lg:pt-36 lg:pb-10`):** Full-bleed **Interactive 4-Object ASCII Wake** (`components/ASCIIWake.tsx`, `lib/hero-fields.ts`, `lib/hero-field-motion.ts`, `lib/hero-wave.ts`) rendering 4 pure 3D studio-lit objects with continuous editorial living motion — Badminton racket + bouncing vermilion shuttlecock (default), Coding 3/4 laptop cycling cleanly across **2 developer scenes** (Code Editor typing/scrolling with white blinking cursor ↔ Terminal build/deploy progress bar `0→100%` & completion badge) with glass scanline sheen and keyboard glow, Road bicycle with vermilion frame, spinning wheels/crank & airflow streaks, and Vietnamese Phin drip coffee (saucer, low glass with handle, phin, vermilion brewed pool, falling drops, surface ripple & curling steam wisps) — shuffle-bag switching on click/tap via a unified `~1.05s` organic Signal Vermilion wave morph (`data-ascii-pose`, `lib/hero-wave.ts`, no overlapping click ring) whose subtle azimuthally modulated wavefront contour stays synced 1:1 across `smoothstep` mask blending, Signal Vermilion crest glow, radial dot/glyph crest displacement (`6.5px` desktop / `4.2px` mobile), `0.78` wake-heat injection, and exact organic mid-morph state baking on rapid multi-clicks (off-object hero presses keep the decorative `2.2s` organic expanding ring without switching poses), directly over `var(--bg)` with desktop right-edge grid alignment, live `>= 24px` `#hero-heading` right-edge clearance, `>= 44px` CTA clearance, and `>= 32px` mobile/tablet heading clearance. Monochrome `--ink` halftone dots wake into Bencho's `@ -> % -> # -> * -> + -> = -> - -> : -> dot` cooling trail with `14px` desktop / `9px` mobile magnetic pull, `cursor: pointer` hover feedback, Signal Vermilion reserved for object accents and wave/ring crests, live Dark/Light polarity inversion, `rAF` pausing cleanly to `0%` CPU whenever off-screen or on hidden tabs, and `prefers-reduced-motion: reduce` running a calm `0.45×` living loop with `pull = 0`, `push = 0`, and instant pose swap (no wave morph); paired with monumental `<h1>`, vermilion architectural hairline, `max-w-[52ch]` supporting line, clean metadata (single-line desktop, trailing-middot-free two-line mobile), and single primary CTA (`#projects`), with zero eyebrow pill, pose-picker chrome, pause clutter, or stat strip.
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
- **Interactive 4-Object ASCII Wake (`components/ASCIIWake.tsx`, `lib/hero-field-codec.ts`, `lib/hero-field-motion.ts`, `lib/hero-fields.ts`, `lib/hero-wave.ts`, `lib/hero-{badminton,coding,cycling,coffee}-field.ts`):** Upgrades the hero Canvas 2D integration of [Bencho's AsciiWake](https://bencho.dev/blocks/ascii-wake) (Lorenzo Cabra, MIT License) to cycle through 4 pure 3D studio-lit objects (zero human silhouettes) encoded as `320x324` (`80:81`) 5-bit procedural directional-lit fields sharing the lazy-cached zero-allocation RLE codec in `lib/hero-field-codec.ts` and animated by `lib/hero-field-motion.ts`: long-shaft Badminton racket + bouncing vermilion shuttlecock with impact glint (default), Coding 3/4 laptop cycling cleanly across **2 developer scenes** (Code Editor typing/scrolling with white blinking cursor ↔ Terminal build/deploy progress bar `0→100%` & completion badge) with glass scanline sheen and keyboard glow, Road bicycle with vermilion frame, 5 rotating spokes, 2 spinning aero-rim decals per wheel, crank/pedals & wind streaks, and Vietnamese Phin drip coffee (saucer, low glass with handle, phin, vermilion brewed pool, falling drops, surface ripple/splash & 3 bold rising billowing steam plumes with detached puffs). Clicking or tapping the object region (`data-asc-hover="true"` / `cursor: pointer`, clean `<= 8px` tap slop) switches poses via a pure non-repeating shuffle-bag (`pickNextHeroField`) and a unified `~1.05s` organic Signal Vermilion wave morph (`WAVE_MORPH_DURATION = 1.05s`, single wave with no separate overlapping click ring) powered by the pure, zero-allocation azimuthally modulated wavefront contour in `lib/hero-wave.ts`. Radiating from the click/tap coordinate, the wave stays synced 1:1 across live incoming-object evaluation, `smoothstep` mask blending (`34px` desktop / `24px` mobile band), Signal Vermilion crest glow, subtle radial dot/glyph crest displacement (`6.5px` desktop / `4.2px` mobile, disabled under `prefers-reduced-motion: reduce`), wake-heat injection (`0.78`) along newly swept cells for the cooling ASCII trail, reusable `PoseGridBuffers` swapping on completion, and exact organic mid-morph state baking seamlessly on rapid multi-clicks (de-duplicating against the in-flight target pose). Off-object hero presses retain the decorative `2.2s` expanding ring (sharing the subtle organic contour) without changing poses. Preserves Bencho's `7.6px` desktop / `5.1px` mobile staggered halftone grid, `@ -> % -> # -> * -> + -> = -> - -> : -> dot` cooling trail (`COLD = 0.04`, `trail = 1.2s`), `14px` desktop / `9px` mobile magnetic pull, desktop right-edge alignment with live `#hero-heading` (`>= 24px`), CTA (`>= 44px`), and mobile/tablet heading (`>= 32px`) clearances, live Dark/Light polarity inversion across the cached motion bases, active/target grids, and any active morph `fromMask`, zero extra UI chrome, clean `rAF` suspension to `0%` CPU whenever off-screen or on hidden tabs, and `prefers-reduced-motion: reduce` running a calm `0.45×` living loop with `pull = 0`, `push = 0`, and instant pose swap (no wave morph).
- **Form-free 2-column editorial Contact section:** Replaces a static-site contact form and redundant email action buttons with a quiet heading/note column paired beside a `1px`-ruled 4-channel ledger (Email, GitHub, LinkedIn, Phone) so every real contact link is directly accessible without visual clutter.
- **Sakuga VFX button reactions (`lib/sakuga-vfx.ts`, `components/SakugaButton.tsx`):** Preserves the studio resting appearance of all native buttons and links (`4px` radii, vermilion primary fills, borderless nav controls) while layering spring squash/overshoot physics and cel-shaded Canvas 2D anime reactions adapted from [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) (Justin Finkelman, MIT License) in its original anime palette without manga SFX lettering. Full impact reactions (1-frame color inversion, behind-button burst, shards, corner puffs, smoke rings) run on the primary Hero and Featured Project CTAs (with a `180ms` smooth-scroll beat on `#projects`), while lighter secondary squash + edge-aware corner ticks run on utility buttons (`TopNav` language/theme/menu, floating back-to-top, archive reset filter). Explicit user clicks remain active regardless of OS reduced-motion settings, and the rAF clock stops at `0%` idle CPU/GPU once springs and particles settle.

