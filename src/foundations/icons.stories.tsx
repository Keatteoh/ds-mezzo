import { useDeferredValue, useMemo, useState } from 'react'
import { icons } from 'lucide-react'
import preview from '../../.storybook/preview'
import { Input } from '@/components/atoms/input'

// Every icon lucide-react ships, as on the Kalka Icons page. Names are the import
// names: `import { Name } from 'lucide-react'`. Click an icon to copy its name.
const all = Object.entries(icons).sort(([a], [b]) => a.localeCompare(b))

const groups = (entries: typeof all) => {
  const byLetter = new Map<string, typeof all>()
  for (const entry of entries) {
    const letter = entry[0][0].toUpperCase()
    byLetter.set(letter, [...(byLetter.get(letter) ?? []), entry])
  }
  return [...byLetter]
}

type Args = { size: number; strokeWidth: number }

function IconGallery({ size, strokeWidth }: Args) {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const deferred = useDeferredValue(query)

  const matches = useMemo(() => {
    const q = deferred.trim().toLowerCase().replace(/[\s-]/g, '')
    return q ? all.filter(([name]) => name.toLowerCase().includes(q)) : all
  }, [deferred])

  const copy = (name: string) => {
    void navigator.clipboard?.writeText(name)
    setCopied(name)
    window.setTimeout(() => setCopied((c) => (c === name ? null : c)), 1200)
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Input
          type="search"
          aria-label="Search icons"
          placeholder="Search icons, e.g. arrow, calendar, user"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {matches.length} of {all.length} icons
        </p>
      </div>

      {groups(matches).map(([letter, entries]) => (
        <section key={letter} className="flex flex-col gap-4">
          <h2 className="flex items-baseline gap-3 border-b border-border pb-3">
            <span className="text-3xl font-bold">{letter}</span>
            <span className="text-sm text-muted-foreground">{entries.length} icons</span>
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
            {entries.map(([name, Icon]) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => copy(name)}
                  title={`Copy ${name}`}
                  className="flex w-full flex-col items-center gap-3 rounded-md px-2 py-4 text-foreground outline-ring hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid"
                >
                  <Icon size={size} strokeWidth={strokeWidth} aria-hidden />
                  <span className="w-full text-center text-xs leading-4 break-words text-muted-foreground">
                    {copied === name ? 'Copied' : name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {matches.length === 0 && (
        <p className="text-muted-foreground">No icons match “{query}”.</p>
      )}
    </div>
  )
}

const meta = preview.meta({
  title: 'Foundations/Icons',
  component: IconGallery,
  args: { size: 24, strokeWidth: 2 },
  argTypes: {
    size: { control: { type: 'range', min: 12, max: 48, step: 2 } },
    strokeWidth: { control: { type: 'range', min: 1, max: 3, step: 0.25 } },
  },
  parameters: { layout: 'padded' },
})

/** All Lucide icons, grouped A–Z. Search filters by name; click an icon to copy its import name. */
export const AllIcons = meta.story()
