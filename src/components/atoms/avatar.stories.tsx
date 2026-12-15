import { expect, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { approvers, brokenImageUrl, people } from '@/prototype/people'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from './avatar'

// An avatar isn't interactive on its own (wrap it in a Button or link for that), so there are
// no pseudo-state stories. Its states are about the image: loaded, missing, or failed.
const meta = preview.meta({
  title: 'Atoms/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  argTypes: { size: { control: 'select', options: ['sm', 'default', 'lg'] } },
})

const [mira, , , dev] = people

function Person({ src, size }: { src?: string; size?: 'sm' | 'default' | 'lg' }) {
  return (
    <Avatar size={size}>
      {src && <AvatarImage src={src} alt={mira.name} />}
      <AvatarFallback>{mira.initials}</AvatarFallback>
    </Avatar>
  )
}

// Content=Image (Kalka): the photo, with a hairline edge.
export const ImageSm = meta.story({ render: () => <Person src={mira.imageUrl} size="sm" /> })
export const Image = meta.story({ render: () => <Person src={mira.imageUrl} /> })
export const ImageLg = meta.story({ render: () => <Person src={mira.imageUrl} size="lg" /> })

// Content=Initials (Kalka): no photo. Also what shows while a photo loads.
export const InitialsSm = meta.story({ render: () => <Person size="sm" /> })
export const Initials = meta.story({ render: () => <Person /> })
export const InitialsLg = meta.story({ render: () => <Person size="lg" /> })

/** The photo fails to load: the initials stay, and the fallback carries the name. */
export const BrokenImage = meta.story({
  render: () => (
    <Avatar>
      <AvatarImage src={brokenImageUrl} alt={dev.name} />
      <AvatarFallback aria-label={dev.name}>{dev.initials}</AvatarFallback>
    </Avatar>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByText(dev.initials)).toBeVisible()
    await expect(canvas.queryByRole('img')).toBeNull()
  },
})

/** Approvers on an order: three faces, then a count for the rest. */
export const Group = meta.story({
  render: () => (
    <AvatarGroup>
      {approvers.shown.map((person) => (
        <Avatar key={person.name}>
          <AvatarImage src={person.imageUrl} alt={person.name} />
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount aria-label={`${approvers.more} more approvers`}>+{approvers.more}</AvatarGroupCount>
    </AvatarGroup>
  ),
})
