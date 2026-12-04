# Vo Ngoc Minh — Portfolio

Bilingual (English / Vietnamese) personal portfolio for **Vo Ngoc Minh**, Technical Consultant & Web Developer. Built with a High-Contrast Dark & Light Studio visual system, WebGL/Canvas fluted architectural glass hero stage, and anime-inspired Sakuga button VFX.

## Tech Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** TypeScript 5.9
- **Styling:** Tailwind CSS v4 with semantic CSS design tokens (`DESIGN.md`)
- **Typography:** `Bricolage Grotesque` (display) & `Be Vietnam Pro` (body) via `next/font/google`
- **Interactive Graphics:** WebGL2/WebGL1/Canvas 2D hero optical stage (`components/HeroFlutedGlass.tsx`) and zero-dependency Canvas 2D spring-physics button VFX (`lib/sakuga-vfx.ts`)

## Getting Started

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Run unit tests (Node built-in test runner)
node --test lib/*.test.ts

# Lint and build for production
npm run lint
npm run build
```

See [DESIGN.md](./DESIGN.md) for the full design system specification, verified WCAG AA contrast tables, typography scale, and architectural decision log.

## Credits

- **Button VFX:** Adapted from [**Sakuga VFX**](https://finktheartist.tech/sakuga-vfx) ([GitHub repository](https://github.com/finktheartist/sakuga-vfx)) by **Justin Finkelman**, licensed under the [MIT License](https://github.com/finktheartist/sakuga-vfx/blob/main/LICENSE). The core spring physics and cel-shaded Canvas 2D button reactions (`lib/sakuga-vfx.ts`) are adapted for React/TypeScript without the Japanese manga SFX lettering (`ドン!`, `カチッ`, etc.) and with an idle-zero animation loop.
