// Builds src/styles/mezzo.css from the DS Mezzo design tokens with Style Dictionary.
// Kalka or Figma export (W3C DTCG): <tokenSource>/Primitives, Semantic/Light|Dark, Dimensions.
// Hand-written: tokens/custom/motion.tokens.json, tokens/custom/typography.tokens.json.
// The export's path is the single `config.tokenSource` line in package.json.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import StyleDictionary from 'style-dictionary'
import { formattedVariables } from 'style-dictionary/utils'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const SOURCE = pkg.config.tokenSource
const OUTPUT = 'src/styles/mezzo.css'
const HAND_WRITTEN = ['tokens/custom/motion.tokens.json', 'tokens/custom/typography.tokens.json']

// Stop on an incomplete export: Style Dictionary skips missing files without an error.
const tokenFiles = (collection) => {
  const dir = `${SOURCE}/${collection}`
  return existsSync(dir) ? readdirSync(dir).filter((file) => file.endsWith('.tokens.json')) : []
}
const problems = []
for (const collection of ['Primitives', 'Dimensions']) {
  const count = tokenFiles(collection).length
  if (count !== 1) problems.push(`${SOURCE}/${collection}/ needs exactly one .tokens.json file, found ${count}`)
}
for (const mode of ['Light', 'Dark']) {
  if (!tokenFiles('Semantic').includes(`${mode}.tokens.json`)) problems.push(`${SOURCE}/Semantic/${mode}.tokens.json is missing`)
}
if (!problems.length) {
  const names = (node, path = []) => Object.entries(node).flatMap(([key, value]) => {
    if (key.startsWith('$') || typeof value !== 'object' || value === null) return []
    return '$value' in value ? [[...path, key].join('/')] : names(value, [...path, key])
  })
  const read = (mode) => new Set(names(JSON.parse(readFileSync(`${SOURCE}/Semantic/${mode}.tokens.json`, 'utf8'))))
  const [light, dark] = [read('Light'), read('Dark')]
  for (const name of light) if (!dark.has(name)) problems.push(`Semantic ${name} is in Light but not in Dark`)
  for (const name of dark) if (!light.has(name)) problems.push(`Semantic ${name} is in Dark but not in Light`)
}
if (problems.length) {
  console.error(`Tokens not built:\n${problems.map((problem) => `- ${problem}`).join('\n')}`)
  process.exit(1)
}

// Figma variables have no units, so an export may type Dimensions as plain numbers.
// Every Dimensions token is a px length, so read those numbers as px.
const numbersToPx = (node) => {
  if (typeof node !== 'object' || node === null) return
  if (node.$type === 'number' && typeof node.$value === 'number') {
    node.$type = 'dimension'
    node.$value = { value: node.$value, unit: 'px' }
    return
  }
  Object.values(node).forEach(numbersToPx)
}

// Every exported file repeats file-level $extensions (and the hand-written files a
// $description), which Style Dictionary reports as collisions when it merges them.
// Drop that file-level metadata; token-level $extensions and $descriptions are kept.
StyleDictionary.registerParser({
  name: 'mezzo/strip-file-metadata',
  pattern: /\.json$/,
  parser: ({ contents, filePath }) => {
    const json = JSON.parse(contents)
    delete json.$extensions
    delete json.$description
    if (filePath.replaceAll('\\', '/').includes('/Dimensions/')) numbersToPx(json)
    return json
  },
})

const isSemantic = (token) => token.filePath.replaceAll('\\', '/').includes('/Semantic/')

// CSS variables under one selector, keeping aliases as var() references.
// With `semanticOnly`, only Semantic tokens are written (the Dark block): selecting them
// here, rather than with a file filter, keeps their references to primitives resolvable,
// so Style Dictionary has no filtered-reference warning to raise.
StyleDictionary.registerFormat({
  name: 'mezzo/css-mode',
  format: ({ dictionary, options }) => {
    const allTokens = options.semanticOnly ? dictionary.allTokens.filter(isSemantic) : dictionary.allTokens
    const body = formattedVariables({
      format: 'css',
      dictionary: { ...dictionary, allTokens },
      outputReferences: true,
      usesDtcg: true,
    })
    return `${options.selector} {\n${body}\n}`
  },
})

async function buildMode(mode, selector, semanticOnly = false) {
  const sd = new StyleDictionary({
    source: [
      `${SOURCE}/Primitives/*.tokens.json`,
      `${SOURCE}/Semantic/${mode}.tokens.json`,
      `${SOURCE}/Dimensions/*.tokens.json`,
      ...HAND_WRITTEN,
    ],
    parsers: ['mezzo/strip-file-metadata'],
    log: { verbosity: 'default' },
    platforms: {
      css: {
        transformGroup: 'css',
        prefix: 'mz',
        files: [{
          destination: `${mode}.css`,
          format: 'mezzo/css-mode',
          options: { selector, semanticOnly },
        }],
      },
    },
  })
  const [file] = await sd.formatPlatform('css')
  return file.output.trim()
}

const light = await buildMode('Light', ':root')
const dark = await buildMode('Dark', '.dark', true)

writeFileSync(OUTPUT, `/*
 * DS Mezzo tokens. Generated by \`npm run tokens\` (scripts/build-tokens.mjs). Do not edit.
 * Source: design token export in ${SOURCE}/ (Primitives, Semantic Light/Dark, Dimensions)
 * plus the hand-written motion and typography tokens in tokens/custom/.
 */
${light}

/* Dark: Semantic tokens only; primitives come from :root. */
${dark}
`)
console.log(`Wrote ${OUTPUT}`)
