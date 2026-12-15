// Reads the token files, so the Foundations stories always show the current export.
// Finds collections by folder, like scripts/build-tokens.mjs: mode file names can differ.
type Token = { $type?: string; $value: unknown }
type Group = { [key: string]: Token | Group }

const files = import.meta.glob<Group>('/tokens/**/*.tokens.json', { eager: true, import: 'default' })

function read(path: string): Group {
  const match = Object.entries(files).find(([file]) => file.startsWith(`/tokens/${path}`))
  if (!match) throw new Error(`No token file at tokens/${path}`)
  return match[1]
}

const entries = (group: Token | Group) =>
  Object.entries(group as Group).filter(([key]) => !key.startsWith('$'))

const px = (value: unknown) =>
  typeof value === 'number' ? value : (value as { value: number }).value

const primitives = read('source/Primitives/')
const dimensions = read('source/Dimensions/')
const typography = read('custom/typography').font as Group
const motion = read('custom/motion')

/** Colour ramps: `{ name: 'spruce', steps: [{ step: '50', hex, cssVar }] }`. */
export const ramps = entries(primitives.color).map(([name, steps]) => ({
  name,
  steps: entries(steps)
    .map(([step, token]) => ({
      step,
      hex: ((token as Token).$value as { hex: string }).hex.toUpperCase(),
      cssVar: `var(--mz-color-${name}-${step})`,
    }))
    .sort((a, b) => Number(a.step) - Number(b.step)),
}))

export function primitive(name: string, step: string) {
  const found = ramps.find((r) => r.name === name)?.steps.find((s) => s.step === step)
  if (!found) throw new Error(`No primitive color/${name}/${step}`)
  return found
}

/** Semantic tokens of one mode, each with the primitive it points at. */
export function semantic(mode: 'Light' | 'Dark') {
  return entries(read(`source/Semantic/${mode}`)).flatMap(([group, tokens]) =>
    entries(tokens).map(([name, token]) => {
      const alias = String((token as Token).$value).replace(/^\{color\.|\}$/g, '')
      return {
        name: `${group}/${name}`,
        alias,
        // The primitive, not the semantic variable, which follows the page's theme.
        cssVar: `var(--mz-color-${alias.replace('.', '-')})`,
      }
    }),
  )
}

export const spacing = entries(dimensions.space)
  .map(([name, token]) => ({ name, px: px((token as Token).$value) }))
  .filter((space) => space.px > 0)
  .sort((a, b) => a.px - b.px)

export const radii = entries(dimensions.radius)
  .map(([name, token]) => ({ name, px: px((token as Token).$value) }))
  .filter((radius) => radius.px > 0)
  .sort((a, b) => a.px - b.px)

export const fontSize = (size: string) => px(((dimensions['font-size'] as Group)[size] as Token).$value)
export const lineHeight = (size: string) => px(((typography['line-height'] as Group)[size] as Token).$value)
export const fontWeight = (weight: string) => ((typography.weight as Group)[weight] as Token).$value as number

/** Durations, shortest first: `{ name: 'fast', ms: 100, use, cssVar }`. */
export const durations = entries(motion.duration)
  .map(([name, token]) => ({
    name,
    ms: px((token as Token).$value),
    use: (token as Token & { $description?: string }).$description ?? '',
    cssVar: `var(--mz-duration-${name})`,
  }))
  .sort((a, b) => a.ms - b.ms)

/** Easings as cubic-bezier control points: `{ name: 'standard', points: [x1, y1, x2, y2], use, cssVar }`. */
export const easings = entries(motion.easing).map(([name, token]) => ({
  name,
  points: (token as Token).$value as [number, number, number, number],
  use: (token as Token & { $description?: string }).$description ?? '',
  cssVar: `var(--mz-easing-${name})`,
}))

/** Ink or Parchment, whichever has more contrast on `hex`. */
export function textOn(hex: string) {
  const ink = primitive('neutral', '950')
  const paper = primitive('neutral', '0')
  return contrast(hex, ink.hex) >= contrast(hex, paper.hex) ? ink.cssVar : paper.cssVar
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
