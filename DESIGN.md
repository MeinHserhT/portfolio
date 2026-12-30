# DESIGN.md: Vo Ngoc Minh Portfolio

## Design Read

Reading this as: Bilingual (EN/VI) personal portfolio for a Technical Consultant & Web Developer (Vo Ngoc Minh), in a High-Contrast Dark Studio editorial-architectural language, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

- **Dial:** `ENERGY 2 / RHYTHM 3 / MOTION 2`
  - **ENERGY 2 (Balanced studio authority):** Confident dark-studio presence led by architectural display typography and one calibrated Signal Vermilion accent, without loud hype gradients or sterile minimalism.
  - **RHYTHM 3 (Asymmetric, mixed compositions):** Every section below the full-bleed hero switches spatial structure to fit its actual content rather than repeating card grids.
  - **MOTION 2 (Scroll-reveal and brisk UI transitions):** Calibrated `150ms` to `240ms` `cubic-bezier(0.22, 1, 0.36, 1)` transitions and one-shot scroll reveals running unconditionally at full motion without OS motion-preference suppression.
- **Theme Strategy:** High-Contrast Dark Studio is the default theme on first load, matching the technical engineering studio identity confirmed by the owner. A full Light mode toggle ships alongside it with parity contrast and instant single-frame theme switching.

---

## Palette & Verified WCAG AA Contrast

Active palette uses neutral marine-charcoal / cool-stone surfaces plus one Signal Vermilion accent. Every color pairing below meets WCAG AA contrast requirements.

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
| `--success` | `#52D18A` | Location indicator and clipboard copy confirmation | `9.99:1` on `--bg`, `9.30:1` on `--surface`, `8.58:1` on `--surface-subtle`, `7.89:1` on `--surface-hover` |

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
| `--success` | `#136B3A` | Location indicator and clipboard copy confirmation | `6.19:1` on `--bg`, `6.58:1` on `--surface`, `5.76:1` on `--surface-subtle`, `5.35:1` on `--surface-hover` |

---

## Typography (2 Webfont Families, 4-Size Body Scale)

- **Display (`font-display`):** `Bricolage Grotesque` (`latin`, `vietnamese`, weights `600, 700`, loaded via `next/font/google` into `--font-bricolage`).
- **Body (`font-sans`):** `Be Vietnam Pro` (`latin`, `vietnamese`, weights `400, 500, 600`, loaded via `next/font/google` into `--font-be-vietnam`).
- **System Monospace (`font-mono`):** No 3rd webfont is downloaded (`JetBrains Mono` removed). Dates and periods use `font-variant-numeric: tabular-nums` on `Be Vietnam Pro`, while technical indices, case-study labels, status badges, and ASCII wake glyphs use Tailwind's system `font-mono` / `ui-monospace` stack with zero extra webfont requests.
- **4-size body scale below the hero (`app/globals.css`):**
  - `--text-heading: clamp(1.625rem, 2.8vw, 2.25rem)` for `<h2>` section headings (`-0.025em` tracking, `1.1` line-height).
  - `--text-subheading: clamp(1.1875rem, 1.5vw, 1.375rem)` for `<h3>` subheadings (`font-display font-semibold`, `-0.015em` tracking).
  - `--text-body: 1rem` for body paragraphs, bullet lists, and primary buttons (`<= 65ch` measure).
  - `--text-sm: 0.875rem` for metadata, periods, stack lines, and navigation links.
- **Hero & Brand exemptions:** Hero `<h1>` scales boldly (`clamp(2.75rem, 6.8vw, 5.75rem)`, `-0.035em` tracking, `0.95` line-height); case-study `<h1>` scales `clamp(2.125rem, 5vw, 3.5rem)`; navbar wordmark uses `font-display font-bold text-[1.0625rem] sm:text-[1.125rem] tracking-[-0.02em]`.

---

## Identity Motif & Visual Assets

- **Identity Motif:** A crisp Signal Vermilion architectural hairline (`var(--accent)`) paired with `tabular-nums` alignment for dates and counts. Used consistently as the hero anchor, section heading bar, active nav indicator, and current-role timeline marker.
- **Interactive 4-Diorama Pixel-Art Stage & Colored ASCII Wake (`components/ASCIIWake.tsx`, `lib/hero-diorama-assets.ts`, `lib/hero-wave.ts`, `public/assets/pixel-scenes/hero-{badminton,coding,cycling,coffee}.webp`):** Interactive Canvas 2D hero stage integrating [Bencho's AsciiWake](https://bencho.dev/blocks/ascii-wake) pointer-wake mechanics (Lorenzo Cabra, MIT License) directly over `bg-[var(--bg)]` so the `<h1>` resolves immediately as LCP. Cycles through 4 floating `320x320` (`1:1`) lossless WebP isometric 2.5D Saigon mini-dioramas (**Badminton** default on load, **Coding**, **Cycling**, and **Coffee**). At rest, dioramas render razor-sharp (`imageSmoothingEnabled = false`) with a subtle vertical breathing float and sparse emissive pixel glints on bright lamps, monitors, and vermilion highlights (`isEmissiveColor`). Pointer hover or touch drags a cooling Colored ASCII wake (`TRAIL = 1.2s`, `DESKTOP_SIZE = 8.2`, `MOBILE_SIZE = 5.8`, `cw = 0.62 * size`, `ch = 0.86 * size`, system monospace): warmed cells paint cell-sized `--bg` dissolve patches (`computeWakeDissolveAlpha`) and theme-adapted Colored ASCII glyphs (`adaptAsciiColor`, `pickAsciiGlyphIndex`, `@ -> % -> # -> * -> + -> = -> - -> : -> .`) with `14px` desktop / `9px` mobile magnetic pull (`PULL = 40`) and hottest wake cores tinted toward Signal Vermilion. Clicking or tapping the diorama (`data-asc-hover="true"` / `cursor: pointer`, `<= 8px` tap slop) triggers a non-repeating shuffle-bag switch (`pickNextHeroField`) via an organic `1.05s` Signal Vermilion ASCII wave morph (`WAVE_MORPH_DURATION = 1.05`, `lib/hero-wave.ts`, `data-ascii-pose`) using an offscreen `Path2D`-clipped `stageCanvas` (plus `snapshotCanvas` baking on rapid multi-clicks) and reusable `DioramaGridBuffers` (`fromGrid` / `toGrid`), synced 1:1 with `34px` desktop / `24px` mobile wave bands, `6.5px` / `4.2px` radial crest push, and `0.78` wake-heat injection. Off-diorama clicks emit decorative `RING_S = 2.2s` expanding organic rings without switching scenes. Adapts live to Dark/Light theme flips, maintains live `#hero-heading` (`>= 24px` horizontal / `>= 24px`–`28px` vertical) and `#projects` CTA (`>= 32px`) clearances plus `TopNav` clearance, and suspends `rAF` to `0%` CPU off-screen (`IntersectionObserver`) or in hidden tabs (`visibilitychange`), running unconditionally at full motion.
- **Real Project Screenshots:** `public/assets/projects/tabflow.webp` and `public/assets/projects/xiangqi.webp` remain untouched as verifiable evidence of shipped work.
- **Hybrid 16-Bit Saigon-to-Kuala Lumpur Parallax & Traffic Footer (`components/FooterPixelScene.tsx`, `lib/footer-pixel-scene.ts`, `public/assets/pixel-scenes/footer-{skyline,midstreet}-{dark,light}.webp`):** Hybrid pixel-art parallax + Canvas 2D integer-grid traffic engine (`3px` virtual pixel block on desktop/tablet, `2px` on mobile, `imageSmoothingEnabled = false`) lazy-loaded via `IntersectionObserver` behind `<footer>`. Composites 4 seamless `640x180` WebP layers — distant HCMC–KL skyline (`0.075x`: Bitexco, Landmark 81, Petronas Twin Towers) and Saigon colonial midstreet/sidewalk (`1.0x`, with lockstep pulsing streetlamp pools and café window glints in Dark mode) — with a live 2-lane asphalt road (`ROAD_SPEED_CSS_PX_PER_SEC = 328` desktop, `0.8x` mobile) and Y-sorted Saigon traffic AI: a Signal Vermilion Hero Sport Motorbike weaving across 2 lanes (pre-signal blinkers, lean shift, headlight beam cone, wind streaks, collision-free overtaking) past scooters, sedans/taxis, and iconic 51B green city buses, plus ambient fireflies (Dark) or sunlit leaves (Light). Uses DOM-measured cosine WCAG AA readability scrims (`scrimAlpha: 0.80` Dark / `0.89` Light behind the contact ledger and colophon; softened `skylineScrimAlpha: 0.50` Dark / `0.56` Light over the skyline; `0%` across the open scenic corridor), suspends `rAF` to `0%` CPU off-screen or on hidden tabs, runs unconditionally at full motion, and provides an accessible Pause/Play toggle in the colophon bar.

---

## Section Rhythm Map (RHYTHM 3)

1. **TopNav (`<header>`):** Single compact desktop line transparent at `y = 0` on home routes, solid `var(--nav-scrolled)` with bottom border and scroll-progress hairline on scroll (or on case-study routes); EN/VI route switcher, instant theme toggle, and labeled mobile menu drawer (`Menu` / `Close`).
2. **Hero (`<main>` top, full-bleed to `y = 0`, `min-h-svh`, `justify-end lg:justify-center lg:pt-36 lg:pb-10`):** Full-bleed **Interactive 4-Diorama Pixel-Art Stage & Colored ASCII Wake** (`components/ASCIIWake.tsx`, `lib/hero-diorama-assets.ts`, `lib/hero-wave.ts`) cycling 4 floating `320x320` WebP isometric Saigon dioramas (Badminton default, Coding, Cycling, Coffee) with razor-sharp resting pixel art, Colored ASCII pointer wake, and organic `1.05s` Signal Vermilion wave morphs (`data-ascii-pose`) directly over `var(--bg)`; paired with monumental `<h1>`, vermilion architectural hairline, `max-w-[52ch]` supporting line, clean metadata (single-line desktop, two-line mobile), and two CTAs (`#projects` primary `SakugaPrimaryAnchor` + `#contact` secondary), with zero eyebrow pill, pose-picker chrome, or stat strip.
3. **Featured Work (`#projects`):** Alternating asymmetric 12-column editorial spreads (7/5 visual-left for TabFlow, reversed 5/7 visual-right for Xiangqi) with real screenshots, plain middot metadata, live Sakuga CTA, and links to bilingual engineering case studies (`/projects/[slug]` / `/vi/projects/[slug]`).
4. **Capabilities (`#capabilities`):** Asymmetric 12-column sticky left title paired with a `1px`-ruled right capability ledger (no 3-column card grid, no generic icons).
5. **Support Tooling & Agent Workflows (`#tooling`):** 2-column surface-card showcase (`components/ToolingSection.tsx`) highlighting internal Google Ads support diagnostics (`Omnitool`, linking to `/projects/omnitool`) and open-source AI agent skills (`mein-suite`, linking to GitHub).
6. **Experience & Education (`#experience`):** Elevated studio surface band with a `Print / Save CV` trigger, 12-column chronological timeline (vermilion current-role marker on left, prose on right), and a divided education strip.
7. **Contact & Footer (`<footer>` top-level landmark):** Balanced 2-column (`6/6`) form-free editorial correspondence layout (left: heading, note, and live location/timezone badge; right: `1px`-ruled 4-channel contact ledger for Email with copy-to-clipboard button, GitHub, LinkedIn, Phone) above an open scenic corridor (`h-28 sm:h-36 lg:h-40`) revealing the hybrid 16-bit Saigon-to-Kuala Lumpur motorbike parallax scene and compact colophon bar with copyright, `Print / Save CV`, `Pause scene` / `Play scene`, and `Back to top`.
8. **Project Case Studies (`/projects/[slug]` & `/vi/projects/[slug]`):** Dedicated static-generated bilingual deep-dive routes (`components/ProjectCaseStudyView.tsx`) for `tabflow`, `xiangqi`, and `omnitool`, covering Problem & Context, System Architecture, Key Engineering Decisions & Trade-offs, Shipped Capabilities, and next-study navigation.

---

## Decision Log

- **Deep marine-charcoal `#0B0E11` default canvas:** Grounds the engineering studio voice while avoiding generic pure-black or neon-purple templates.
- **Single Signal Vermilion `#E84A27` / `#C43414` accent:** Provides crisp focal hierarchy for primary actions and architectural hairlines without flooding cards or icons with accent color.
- **Dark `--accent-fg: #0B0E11` and `--border-strong: #647586`:** Selected strictly by WCAG AA computation (`5.01:1` button text and `>= 3.22:1` interactive borders across every dark surface).
- **`Bricolage Grotesque` + `Be Vietnam Pro` pairing (plus zero-download system `font-mono`):** Both webfonts carry native Vietnamese diacritics with distinct architectural display character and clean body legibility, avoiding a 3rd webfont download while reserving system monospace for indices, technical tags, and ASCII wake glyphs.
- **Disciplined 4-size body scale (`--text-heading`, `--text-subheading`, `--text-body`, `--text-sm`):** Keeps every section below the hero visually structured across `<h2>`, `<h3>`, body prose, and metadata.
- **Tight architectural radii (`4px` controls, `8px` cards):** Reinforces crisp studio drafting geometry and prevents uniform pill-shaped defaults.
- **Alternating section compositions (RHYTHM 3):** Matches each section's real content shape (flagship spreads, capability ledger, 2-column tooling showcase, career timeline, 2-column correspondence ledger, and dedicated bilingual case-study routes) so the page never repeats a template grid.
- **Top-level `<header>`, `<main>`, `<footer>` landmarks plus skip link:** Ensures screen-reader landmark navigation and keyboard jumping work cleanly across every breakpoint.
- **Brisk `150ms` to `240ms` explicit transitions (unconditional full motion):** Supports MOTION 2 tactile feedback with named CSS properties only (never wildcard transitions); OS motion-preference overrides have been removed so all animations and transitions run unconditionally at full motion.
- **Interactive 4-Diorama Pixel-Art Stage & Colored ASCII Wake (`components/ASCIIWake.tsx`, `lib/hero-diorama-assets.ts`, `lib/hero-wave.ts`):** Pairs 4 crisp `320x320` lossless WebP isometric Saigon dioramas (`badminton`, `coding`, `cycling`, `coffee`) with [Bencho's AsciiWake](https://bencho.dev/blocks/ascii-wake) pointer-wake and organic Signal Vermilion wave-morph mechanics (`WAVE_MORPH_DURATION = 1.05`, offscreen `Path2D`-clipped `stageCanvas` / `snapshotCanvas`, reusable `DioramaGridBuffers`, `pickNextHeroField` shuffle-bag). Keeps resting pixel art 100% crisp (`computeWakeDissolveAlpha === 0`), dissolves warmed or wave-swept cells cleanly into theme-adapted Colored ASCII (`adaptAsciiColor`, `pickAsciiGlyphIndex`), maintains live text/CTA clearances and live Dark/Light adaptation, and pauses `rAF` to `0%` CPU whenever off-screen or in hidden tabs.
- **Form-free 2-column editorial Contact section with hybrid 16-bit Saigon-to-KL motorbike parallax (`components/FooterPixelScene.tsx`, `lib/footer-pixel-scene.ts`):** Pairs the direct 4-channel correspondence ledger with 4 seamless `640x180` WebP skyline/street layers and a live 2-lane Saigon motorbike weaving simulation (`328 CSS px/s` desktop, `0.8x` mobile), protected by DOM-measured cosine readability scrims (`0.80` Dark / `0.89` Light behind text bands; `0.50` / `0.56` over the skyline; `0%` in the open corridor), right-padding clearance (`pr-16 min-[1340px]:pr-0`) for the floating `SmoothScroll` button, unconditional full-motion playback, and a manual `Pause scene` / `Play scene` toggle in the colophon bar.
- **Sakuga VFX button reactions (`lib/sakuga-vfx.ts`, `components/SakugaButton.tsx`):** Preserves the studio resting appearance of native buttons and links (`4px` radii, vermilion primary fills, borderless nav controls) while layering spring squash/overshoot physics and cel-shaded Canvas 2D anime reactions adapted from [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) (Justin Finkelman, MIT License) in its original anime palette without manga SFX lettering. Full impact reactions (1-frame color inversion, behind-button burst, shards, corner puffs, smoke rings) run on primary Hero, Featured Project, and Case Study live CTAs (with a `180ms` smooth-scroll beat on `#projects`), while lighter secondary squash + edge-aware corner ticks run on utility controls (`TopNav` language/theme/menu and floating back-to-top). Explicit user clicks run unconditionally at full motion, and the `rAF` clock stops at `0%` idle CPU/GPU once springs and particles settle.

