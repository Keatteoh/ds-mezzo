// Tables for the Foundation page, drawn from the token files so they always match the export.
import type { ReactNode } from 'react'
import {
  durations,
  easings,
  fontFamily,
  fontSize,
  fontSizes,
  fontWeights,
  lineHeight,
  radii,
  ramps,
  semantic,
  sizes,
  spacing,
  styleFor,
  weightFor,
} from '../foundations/tokens'

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="mb-10 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            {head.map((cell, i) => (
              <th key={i} scope="col" className="py-2 pr-4 font-medium">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

const Row = ({ children }: { children: ReactNode }) => (
  <tr className="border-b border-border align-middle last:border-0">{children}</tr>
)
const Cell = ({ children, className = '' }: { children?: ReactNode; className?: string }) => (
  <td className={`py-2 pr-4 ${className}`}>{children}</td>
)
const Var = ({ children }: { children: ReactNode }) => (
  <code className="font-mono text-xs whitespace-nowrap">{children}</code>
)
const rampOrder = ['spruce', 'bronze', 'neutral', 'flame', 'red', 'green', 'blue', 'yellow']
const rank = (name: string) => (rampOrder.includes(name) ? rampOrder.indexOf(name) : rampOrder.length)

// Groups of semantic tokens, by the role they play. Swatches use the semantic variables, so
// they follow the theme toggle.
const roles: { title: string; groups: string[] }[] = [
  { title: 'Background', groups: ['bg'] },
  { title: 'Text', groups: ['text'] },
  { title: 'Border', groups: ['border', 'focus'] },
  { title: 'Primary', groups: ['primary'] },
  { title: 'Secondary', groups: ['secondary'] },
  { title: 'Danger', groups: ['danger'] },
  { title: 'Success', groups: ['success'] },
  { title: 'Warning', groups: ['warning'] },
  { title: 'Info', groups: ['info'] },
  { title: 'Highlight', groups: ['highlight'] },
  { title: 'Overlay', groups: ['overlay', 'shadow'] },
]
// Text on a fill is shown on that fill.
const fillFor: Record<string, string> = {
  'text-on-primary': 'var(--mz-primary-default)',
  'text-on-secondary': 'var(--mz-secondary-default)',
  'text-on-danger': 'var(--mz-danger-default)',
}

// Interactive states in the order they happen; other names keep the token file's order.
const stateOrder = ['default', 'hover', 'pressed', 'subtle', 'text']
const stateRank = (group: string, name: string) =>
  group === 'bg' || group === 'text' || !stateOrder.includes(name) ? stateOrder.length : stateOrder.indexOf(name)

function SemanticSwatch({ group, name }: { group: string; name: string }) {
  const color = `var(--mz-${group}-${name})`
  const isText = group === 'text' || name === 'text'
  const isOver = group === 'overlay' || group === 'shadow'
  return (
    <div className="flex w-18 flex-col gap-1.5 text-xs">
      <span
        aria-hidden
        // The sample is CSS content: text/disabled is low contrast by design, and the sample is decorative.
        className={`grid h-12 place-items-center rounded-sm border border-border text-lg font-semibold ${
          isText ? "after:content-['Aa']" : ''
        }`}
        style={
          isText
            ? { color, background: fillFor[`${group}-${name}`] ?? 'var(--mz-bg-surface)' }
            : isOver
              ? { background: `linear-gradient(${color}, ${color}), var(--mz-bg-surface)` }
              : { background: color }
        }
      />
      <span className="font-medium">{group === 'focus' || group === 'shadow' ? `${group} ${name}` : name}</span>
    </div>
  )
}

/** Semantic colours grouped by role, in the page's current theme. */
export function SemanticColors() {
  const tokens = semantic('Light').map(({ name }) => name.split('/') as [string, string])
  return (
    <div className="mb-10 grid grid-cols-[repeat(auto-fill,minmax(19rem,1fr))] gap-4">
      {roles.map(({ title, groups }) => (
        <section key={title} aria-label={title} className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-1 text-base font-semibold">{title}</h3>
          <p className="mb-3 flex flex-wrap gap-x-3">
            {groups.map((group) => (
              <Var key={group}>{`--mz-${group}-*`}</Var>
            ))}
          </p>
          <div className="flex flex-wrap gap-2">
            {tokens
              .filter(([group]) => groups.includes(group))
              .sort(([ga, a], [gb, b]) => stateRank(ga, a) - stateRank(gb, b))
              .map(([group, name]) => (
                <SemanticSwatch key={`${group}/${name}`} group={group} name={name} />
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** Every primitive colour, one row per ramp. */
export function ColorRamps() {
  return (
    <div className="mb-10 flex flex-col gap-6">
      {[...ramps]
        .sort((a, b) => rank(a.name) - rank(b.name))
        .map(({ name, steps }) => (
          <section key={name} aria-label={name}>
            <h3 className="mb-2 flex items-baseline gap-3 text-base font-semibold">
              {name}
              <Var>{`--mz-color-${name}-*`}</Var>
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
              {steps.map(({ step, hex, cssVar }) => (
                <div key={step} className="flex flex-col gap-1 text-xs">
                  <span className="h-10 rounded-sm border border-border" style={{ background: cssVar }} />
                  <span className="font-semibold">{step}</span>
                  <span className="text-muted-foreground">{hex}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
    </div>
  )
}

/** The type scale: size, line height and default weight per step. */
export function TypeScale() {
  return (
    <>
      <p className="mb-4 text-sm">
        <Var>--mz-font-family-sans</Var>{' '}
        <span className="text-muted-foreground">{fontFamily.join(', ')}</span>
      </p>
      <Table head={['Style', 'Size', 'Line height', 'Weight', 'Variables']}>
        {[...fontSizes].reverse().map((size) => (
          <Row key={size}>
            <Cell>
              <span
                className="whitespace-nowrap"
                style={{
                  fontSize: `var(--mz-font-size-${size})`,
                  lineHeight: `var(--mz-font-line-height-${size})`,
                  fontWeight: `var(--mz-font-weight-for-${size})`,
                }}
              >
                {styleFor(size)}
              </span>
            </Cell>
            <Cell className="text-muted-foreground">{fontSize(size)}</Cell>
            <Cell className="text-muted-foreground">{lineHeight(size)}</Cell>
            <Cell className="text-muted-foreground">{weightFor(size)}</Cell>
            <Cell>
              <span className="flex flex-col gap-0.5">
                <Var>{`--mz-font-size-${size}`}</Var>
                <Var>{`--mz-font-line-height-${size}`}</Var>
                <Var>{`--mz-font-weight-for-${size}`}</Var>
              </span>
            </Cell>
          </Row>
        ))}
      </Table>
    </>
  )
}

export function FontWeights() {
  return (
    <Table head={['Sample', 'Value', 'Variable']}>
      {fontWeights.map(({ name, value }) => (
        <Row key={name}>
          <Cell className="text-base">
            <span style={{ fontWeight: value }}>{name[0].toUpperCase() + name.slice(1)}</span>
          </Cell>
          <Cell className="text-muted-foreground">{value}</Cell>
          <Cell>
            <Var>{`--mz-font-weight-${name}`}</Var>
          </Cell>
        </Row>
      ))}
    </Table>
  )
}

export function Spacing() {
  return (
    <Table head={['Sample', 'Value', 'Variable']}>
      {spacing.map(({ name, px }) => (
        <Row key={name}>
          <Cell className="w-1/2">
            <span
              className="block h-3 rounded-[2px] bg-primary"
              style={{ width: `var(--mz-space-${name})` }}
            />
          </Cell>
          <Cell className="text-muted-foreground">{px}px</Cell>
          <Cell>
            <Var>{`--mz-space-${name}`}</Var>
          </Cell>
        </Row>
      ))}
    </Table>
  )
}

export function Radius() {
  return (
    <Table head={['Sample', 'Value', 'Variable']}>
      {radii.map(({ name, px }) => (
        <Row key={name}>
          <Cell className="w-16">
            <span
              className="block size-12 border border-primary bg-primary-subtle"
              style={{ borderRadius: `var(--mz-radius-${name})` }}
            />
          </Cell>
          <Cell className="text-muted-foreground">{name === 'full' ? 'Fully round' : `${px}px`}</Cell>
          <Cell>
            <Var>{`--mz-radius-${name}`}</Var>
          </Cell>
        </Row>
      ))}
    </Table>
  )
}

export function Sizes() {
  return (
    <Table head={['Sample', 'Value', 'Variable']}>
      {sizes.map(({ name, px }) => (
        <Row key={name}>
          <Cell className="w-16">
            <span
              className={`block border border-primary bg-primary-subtle ${
                name.startsWith('avatar') ? 'rounded-full' : 'rounded-sm'
              }`}
              style={{ width: `var(--mz-size-${name})`, height: `var(--mz-size-${name})` }}
            />
          </Cell>
          <Cell className="text-muted-foreground">{px}px</Cell>
          <Cell>
            <Var>{`--mz-size-${name}`}</Var>
          </Cell>
        </Row>
      ))}
    </Table>
  )
}

export function Motion() {
  return (
    <>
      <Table head={['Value', 'Variable', 'Use for']}>
        {durations.map(({ name, ms, use }) => (
          <Row key={name}>
            <Cell className="text-muted-foreground">{ms} ms</Cell>
            <Cell>
              <Var>{`--mz-duration-${name}`}</Var>
            </Cell>
            <Cell>{use}</Cell>
          </Row>
        ))}
      </Table>
      <Table head={['Value', 'Variable', 'Use for']}>
        {easings.map(({ name, points, use }) => (
          <Row key={name}>
            <Cell className="whitespace-nowrap text-muted-foreground">cubic-bezier({points.join(', ')})</Cell>
            <Cell>
              <Var>{`--mz-easing-${name}`}</Var>
            </Cell>
            <Cell>{use}</Cell>
          </Row>
        ))}
      </Table>
    </>
  )
}
