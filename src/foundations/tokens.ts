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

type RawColor = { components: [number, number, number]; alpha?: number; hex: string }

/** A semantic value: the primitive it points at, or a raw colour such as a translucent shadow. */
function semanticValue(value: unknown) {
  if (typeof value === 'string') {
    const alias = value.replace(/^\{color\.|\}$/g, '')
    // The primitive, not the semantic variable, which follows the page's theme.
    return { alias, cssVar: `var(--mz-color-${alias.replace('.', '-')})` }
  }
  const { components, alpha = 1, hex } = value as RawColor
  if (alpha === 1) return { alias: hex.toUpperCase(), cssVar: hex }
  const [r, g, b] = components.map((c) => Math.round(c * 255))
  return { alias: `${hex.toUpperCase()} at ${Math.round(alpha * 100)}%`, cssVar: `rgba(${r}, ${g}, ${b}, ${alpha})` }
}

/** Semantic tokens of one mode, each with the primitive it points at. */
export function semantic(mode: 'Light' | 'Dark') {
  return entries(read(`source/Semantic/${mode}`)).flatMap(([group, tokens]) =>
    entries(tokens).map(([name, token]) => ({
      name: `${group}/${name}`,
      variable: `--mz-${group}-${name}`,
      ...semanticValue((token as Token).$value),
    })),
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

/** Fixed sizes for controls, icons and avatars: `{ name: 'control-md', px: 44 }`. */
export const sizes = entries(dimensions.size)
  .map(([name, token]) => ({ name, px: px((token as Token).$value) }))
  .sort((a, b) => a.name.split('-')[0].localeCompare(b.name.split('-')[0]) || a.px - b.px)

export const fontFamily = ((typography.family as Group).sans as Token).$value as string[]
export const fontSizes = entries(dimensions['font-size']).map(([name]) => name)
export const fontWeights = entries(typography.weight).map(([name, token]) => ({
  name,
  value: (token as Token).$value as number,
}))
/** The style each size is for, such as Body or Heading 1. */
export const styleFor = (size: string) =>
  ((typography['weight-for'] as Group)[size] as Token & { $description?: string }).$description ?? ''
export const weightFor = (size: string) =>
  String(((typography['weight-for'] as Group)[size] as Token).$value).replace(/^\{font\.weight\.|\}$/g, '')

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
