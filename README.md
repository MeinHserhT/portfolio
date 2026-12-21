# Vo Ngoc Minh - Portfolio

Bilingual (English / Vietnamese) personal portfolio for **Vo Ngoc Minh**, Technical Consultant & Web Developer. Built with a High-Contrast Dark & Light Studio visual system, an interactive Canvas 2D monochrome halftone-to-ASCII badminton jump-smash hero wake, and anime-inspired Sakuga button VFX.

## Tech Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** TypeScript 5.9
- **Styling:** Tailwind CSS v4 with semantic CSS design tokens (`DESIGN.md`)
- **Typography:** `Bricolage Grotesque` (display) & `Be Vietnam Pro` (body) via `next/font/google`
- **Interactive Graphics:** Canvas 2D Badminton Jump-Smash ASCII Wake (`components/HeroBadmintonAscii.tsx`, `lib/hero-ascii-wake.ts`, `lib/hero-badminton-field.ts`) and zero-dependency Canvas 2D spring-physics button VFX (`lib/sakuga-vfx.ts`)

## Getting Started

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Lint and build for production
npm run lint
npm run build
```

See [DESIGN.md](./DESIGN.md) for the full design system specification, verified WCAG AA contrast tables, typography scale, and architectural decision log.

## Credits

- **Hero ASCII Wake:** Adapted from [AsciiWake](https://bencho.dev/blocks/ascii-wake) by Lorenzo Cabra / Bencho (MIT License).
- **Button VFX:** Adapted from [Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) by Justin Finkelman ([MIT License](https://github.com/finktheartist/sakuga-vfx/blob/main/LICENSE)).
