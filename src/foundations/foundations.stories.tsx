import preview from '../../.storybook/preview'
import {
  fontSize,
  fontWeight,
  lineHeight,
  primitive,
  radii,
  ramps,
  semantic,
  spacing,
  textOn,
} from './tokens'

// The Kalka Foundations page, drawn from the token files. These stories document the
// tokens, so unlike components they may show primitives.
const meta = preview.meta({ title: 'Foundations/Tokens', tags: ['autodocs'] })

const brand = [
  { name: 'Blue Spruce', ramp: 'spruce', step: '700', use: 'Primary: actions, links, selection' },
  { name: 'Bronze', ramp: 'bronze', step: '500', use: 'Secondary: supporting actions, tags' },
  { name: 'Ink Black', ramp: 'neutral', step: '950', use: 'Text in Light, canvas in Dark' },
  { name: 'Parchment', ramp: 'neutral', step: '50', use: 'Canvas in Light, text in Dark' },
  { name: 'Flame Orange', ramp: 'flame', step: '500', use: 'Highlight: dividers and small marks only, never text on light' },
]

/** The five brand colours and what each is for. */
export const BrandPalette = meta.story({
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-4">
      {brand.map(({ name, ramp, step, use }) => {
        const { hex, cssVar } = primitive(ramp, step)
        return (
          <div key={name} className="flex flex-col gap-3">
            <div
              className="flex h-40 items-end rounded-md border border-border p-4 text-xl font-bold"
              style={{ background: cssVar, color: textOn(hex) }}
            >
              {hex}
            </div>
            <p className="font-semibold">{name}</p>
            <p className="text-sm text-muted-foreground">{use}</p>
          </div>
        )
      })}
    </div>
  ),
})

const rampRoles: Record<string, string> = {
  spruce: 'Primary',
  bronze: 'Secondary',
  neutral: 'Parchment to Ink',
  flame: 'Highlight',
  red: 'Status, error',
  green: 'Status, success',
  blue: 'Status, info',
  yellow: 'Status, warning',
}
const rampOrder = Object.keys(rampRoles)
const rampRank = (name: string) => (rampOrder.includes(name) ? rampOrder.indexOf(name) : rampOrder.length)

/** Raw values. Components never use these directly. */
export const PrimitiveRamps = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      {[...ramps]
        .sort((a, b) => rampRank(a.name) - rampRank(b.name))
        .map(({ name, steps }) => (
          <div key={name} className="flex items-center gap-4">
            <div className="w-32 shrink-0">
              <p className="font-semibold">{name}</p>
              <p className="text-sm text-muted-foreground">{rampRoles[name]}</p>
            </div>
            <div className="flex min-w-0 grow gap-1">
              {steps.map(({ step, hex, cssVar }) => (
                // Labels sit under the swatch: on mid-tone steps neither Ink nor Parchment
                // reaches 4.5:1, so text on the colour itself can't be read reliably.
                <div key={step} className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs">
                  <div className="h-12 rounded-sm border border-border" style={{ background: cssVar }} />
                  <span className="font-semibold">{step}</span>
                  <span className="truncate text-muted-foreground">{hex}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
    </div>
  ),
})

function ModePanel({ mode }: { mode: 'Light' | 'Dark' }) {
  const tokens = semantic(mode)
  const color = (name: string) => tokens.find((t) => t.name === name)?.cssVar
  return (
    <section
      aria-label={mode}
      className="rounded-lg border p-8"
      style={{
        // The mode's own colours, whichever theme the page is in.
        background: color(mode === 'Light' ? 'bg/surface' : 'bg/canvas'),
        color: color('text/primary'),
        borderColor: color('border/default'),
      }}
    >
      <h3 className="mb-4 text-xl font-semibold">{mode}</h3>
      <ul className="flex flex-col gap-3">
        {tokens.map(({ name, alias, cssVar }) => (
          <li key={name} className="flex items-center gap-3 text-sm">
            <span
              className="size-7 shrink-0 rounded-sm border"
              style={{ background: cssVar, borderColor: color('border/default') }}
            />
            <span className="grow font-semibold">{name}</span>
            <span style={{ color: color('text/secondary') }}>{alias}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Bind components to these names only. Each one points at a primitive per mode, so a theme
 * change is a mode switch, not a redraw.
 */
export const SemanticTokens = meta.story({
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(20rem,1fr))] gap-6">
      <ModePanel mode="Light" />
      <ModePanel mode="Dark" />
    </div>
  ),
})

const typeScale = [
  { name: 'Display', size: '5xl', weight: 'bold', tracking: '-0.02em' },
  { name: 'Heading 1', size: '4xl', weight: 'bold', tracking: '-0.02em' },
  { name: 'Heading 2', size: '3xl', weight: 'bold' },
  { name: 'Heading 3', size: '2xl', weight: 'semibold' },
  { name: 'Title', size: 'xl', weight: 'semibold' },
  { name: 'Body large', size: 'lg', weight: 'regular' },
  { name: 'Body', size: 'md', weight: 'regular' },
  { name: 'Label', size: 'sm', weight: 'semibold' },
  { name: 'Small', size: 'sm', weight: 'regular' },
  { name: 'Caption', size: 'xs', weight: 'medium' },
]

/** Inter. Size / line height, weight, letter spacing. */
export const Typography = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      {typeScale.map(({ name, size, weight, tracking }) => (
        <div key={name} className="flex items-end gap-6 border-b border-border pb-3">
          <span
            className="grow"
            style={{
              fontSize: `var(--mz-font-size-${size})`,
              lineHeight: `var(--mz-font-line-height-${size})`,
              fontWeight: `var(--mz-font-weight-${weight})`,
              letterSpacing: tracking,
            }}
          >
            {name}
          </span>
          <span className="w-45 shrink-0 text-sm text-muted-foreground">
            {[`${fontSize(size)} / ${lineHeight(size)}`, fontWeight(weight), tracking].filter(Boolean).join(', ')}
          </span>
        </div>
      ))}
    </div>
  ),
})

/** 4 px base. Bars are drawn at 2.5 times the token. */
export const Spacing = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      {spacing.map(({ name }) => (
        <div key={name} className="flex h-5 items-center gap-4">
          <span className="w-22 shrink-0 text-sm text-muted-foreground">space/{name}</span>
          <span
            className="h-3 rounded-[2px] bg-(--mz-color-spruce-400)"
            style={{ width: `calc(var(--mz-space-${name}) * 2.5)` }}
          />
        </div>
      ))}
    </div>
  ),
})

/**
 * Controls use md. Controls are 44 px tall for touch; 36 and 52 are set as size tokens for
 * dense and large layouts.
 */
export const Radius = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-4">
      {radii.map(({ name, px }) => (
        <div key={name} className="flex w-18 flex-col items-center gap-2">
          <div
            className="size-16 border border-(--mz-color-bronze-500) bg-(--mz-color-bronze-200)"
            style={{ borderRadius: `var(--mz-radius-${name})` }}
          />
          <span className="text-sm text-muted-foreground">{name === 'full' ? name : `${name} ${px}`}</span>
        </div>
      ))}
    </div>
  ),
})
