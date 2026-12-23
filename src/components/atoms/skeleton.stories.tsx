import preview from '../../../.storybook/preview'
import { Skeleton } from './skeleton'

// A static bg/subtle block that holds the place of content while it loads. It doesn't pulse,
// and it's hidden from screen readers: mark the loading region aria-busy instead.
const meta = preview.meta({
  title: 'Atoms/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
})

/** A 12 px text bar. */
export const Text = meta.story({ args: { className: 'h-3 w-38' } })

/** An avatar and a name, as in a table row. */
export const AvatarAndName = meta.story({
  render: () => (
    <div className="flex items-center gap-2">
      <Skeleton className="size-avatar-sm rounded-full" />
      <Skeleton className="h-3 w-22" />
    </div>
  ),
})

export const Dark = meta.story({ args: { className: 'h-3 w-38' }, globals: { theme: 'dark' } })
