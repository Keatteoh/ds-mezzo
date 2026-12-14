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
- `npm run tokens`: rebuild `tokens/mezzo.css` from the token files (Style Dictionary, `scripts/build-tokens.mjs`)

## Structure

- `src/components/atoms`, `molecules`, `organisms`: components by atomic level. `shadcn add` installs into `atoms` because the `ui` alias in `components.json` points there. Re-running `shadcn init` resets that alias to `@/components/ui`, so set it back afterward.
- Stories sit next to their component (`*.stories.tsx`) and use CSF factories: `preview.meta({...})` and `meta.story({...})`, importing `preview` from `.storybook/preview.tsx`. The preview imports `src/index.css`, adds the a11y, docs, and themes addons, and toggles light/dark by putting the `dark` class on `<html>`.
- `@/` resolves to `src/` (set in `vite.config.ts` and both tsconfigs).
- **Kalka is the token source.** The design file is `design/ds-mezzo.kalka`. Its variables are exported as W3C DTCG files into the folder named by `config.tokenSource` in `package.json` (currently `tokens`): `Primitives/`, `Semantic/Light` and `Semantic/Dark`, `Dimensions/`. Change that one line to point the build at another export.
- Hand-written tokens for what Kalka has no variables for: `tokens/motion.tokens.json` (durations fast/base/slow, easings standard/emphasized) and `tokens/typography.tokens.json` (Inter family, weights, a line height and default weight per font size).
- To rebuild after a token change: re-export the variables from Kalka as DTCG into `tokens/` (replacing `Primitives`, `Semantic`, `Dimensions`), then run `npm run tokens`. It writes `tokens/mezzo.css`: every token as a `--mz-` variable in `:root` (Light), and only Semantic tokens again under `.dark`. Never edit `tokens/mezzo.css` by hand.
- `src/styles/shadcn-bridge.css` maps shadcn's variables (`--background`, `--primary`, `--border`, `--ring`, `--radius`, …) to `--mz-` semantic tokens. `--chart-*` and `--sidebar-*` have no Kalka token and are deliberately undefined; add Kalka tokens before using them. `src/index.css` holds no raw values: its `@theme` exposes the shadcn slots, extra Mezzo roles (`primary-hover`, `highlight`, `success`, `warning`, `info`, `field`, `disabled`, `h-control`) and the Kalka radius scale (`rounded-sm` to `rounded-xl`) to Tailwind. Font is Inter.
- `src/patterns`: recurring compositions of components.
- `src/pages`: full page layouts.
- `src/prototype`: mock data.
- `tokens/`: design tokens.

## Rules

- **Components are presentational.** They take data only through props: no fetching, no global state, and no importing mock data.
- **Mock data lives in `src/prototype/`.** Prototypes and stories pull sample data from there and pass it in through props.
- **Flame orange (`highlight`) is for small marks only** (dividers, dots), never text on light grounds: it is 2.65:1 on Parchment.
- **Use semantic tokens only.** Style with semantic tokens, never raw values or base palette tokens.
- **Animate only with motion tokens, and respect reduced motion.** Durations and easings come from motion tokens (`--mz-duration-fast|base|slow`, `--mz-easing-standard|emphasized`). Every animation has a `prefers-reduced-motion` fallback.
- **Every component has stories for all its states**, such as default, hover, focus, active, disabled, loading, empty, and error, wherever they apply.
- **Use only components and props that exist in this repo.** Don't invent components, props, or variants. If nothing fits, say so, and propose an addition instead of improvising one.
