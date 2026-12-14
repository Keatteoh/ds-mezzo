# DS Mezzo

A design system for enterprise web and mobile apps: Vite, React, Tailwind CSS v4 and shadcn/ui, documented in Storybook.

## Palette

| Role | Token | Light | Dark |
| --- | --- | --- | --- |
| Primary (Blue Spruce) | `primary/default` | #006A5A | spruce 400 |
| Secondary (Bronze) | `secondary/default` | #D58936, Ink text | #D58936, Ink text |
| Text (Ink) | `text/primary` | #011916 | #EEE6E1 |
| Canvas (Parchment) | `bg/canvas` | #EEE6E1 | #011916 |
| Highlight (Flame) | `highlight/default` | #FF5100, marks only | #FF5100 |

Secondary hover and pressed get lighter, not darker, so Ink text keeps its contrast. Flame never sets text on light grounds.

## Tokens

- `tokens/Primitives`, `tokens/Semantic` (Light, Dark), `tokens/Dimensions`: W3C design token files exported from `design/ds-mezzo.kalka`. These are the source of truth.
- `tokens/mezzo.css`: the same tokens as `--mz-` CSS variables, Dark under `.dark`. Regenerate it when the tokens change.
- Components use semantic names only (`bg-primary`, `text-muted-foreground`, `border-input`, `bg-highlight`), never primitives.

## Commands

- `npm run dev`, `npm run build`, `npm run lint`
- `npm run storybook`: Storybook on port 6006, with a light/dark toggle
