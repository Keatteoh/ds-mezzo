# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

DS Mezzo is a design system built on Vite, React, TypeScript, Tailwind CSS v4, and shadcn/ui (Radix base, Nova preset), documented in Storybook 11. There is no test setup yet; when one is added, record how to run a single test here.

## Commands

- `npm run dev`: start the dev server
- `npm run build`: type-check (`tsc -b`) and build
- `npm run lint`: lint with oxlint
- `npm run storybook`: Storybook on port 6006; `npm run build-storybook` builds it to `storybook-static/`
- `npx shadcn@latest add <component>`: install a shadcn component into `src/components/atoms`

## Structure

- `src/components/atoms`, `molecules`, `organisms`: components by atomic level. `shadcn add` installs into `atoms` because the `ui` alias in `components.json` points there. Re-running `shadcn init` resets that alias to `@/components/ui`, so set it back afterward.
- Stories sit next to their component (`*.stories.tsx`) and use CSF factories: `preview.meta({...})` and `meta.story({...})`, importing `preview` from `.storybook/preview.tsx`. The preview imports `src/index.css`, adds the a11y, docs, and themes addons, and toggles light/dark by putting the `dark` class on `<html>`.
- `@/` resolves to `src/` (set in `vite.config.ts` and both tsconfigs).
- Tokens come from the Kalka file `design/ds-mezzo.kalka`. `tokens/*/*.tokens.json` (W3C DTCG: Primitives, Semantic Light/Dark, Dimensions) are the source of truth; `tokens/mezzo.css` is generated from them as `--mz-` CSS variables, Light in `:root` and Dark under `.dark`. `src/index.css` imports it and maps shadcn's slots (`--primary`, `--border`, …) to Mezzo semantic tokens, plus extra Tailwind colors for roles shadcn lacks (`primary-hover`, `highlight`, `success`, `warning`, `info`, `field`, `disabled`). Font is Inter.
- `src/patterns`: recurring compositions of components.
- `src/pages`: full page layouts.
- `src/prototype`: mock data.
- `tokens/`: design tokens.

## Rules

- **Components are presentational.** They take data only through props: no fetching, no global state, and no importing mock data.
- **Mock data lives in `src/prototype/`.** Prototypes and stories pull sample data from there and pass it in through props.
- **Flame orange (`highlight`) is for small marks only** (dividers, dots), never text on light grounds: it is 2.65:1 on Parchment.
- **Use semantic tokens only.** Style with semantic tokens, never raw values or base palette tokens.
- **Animate only with motion tokens, and respect reduced motion.** Durations and easings come from motion tokens. Every animation has a `prefers-reduced-motion` fallback.
- **Every component has stories for all its states**, such as default, hover, focus, active, disabled, loading, empty, and error, wherever they apply.
- **Use only components and props that exist in this repo.** Don't invent components, props, or variants. If nothing fits, say so, and propose an addition instead of improvising one.
