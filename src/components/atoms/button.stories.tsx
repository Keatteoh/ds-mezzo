import { useState } from 'react'
import type * as React from 'react'
import { ArrowRightIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { buttonLabels } from '@/prototype/button-labels'
import { Button } from './button'

// Docs live in button.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Atoms/Button',
  component: Button,
  args: { children: buttonLabels.save, onClick: fn() },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'secondary', 'tertiary'],
    },
    size: {
      control: 'select',
      options: ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'],
    },
    loading: { control: 'boolean' },
    iconLeft: { control: false },
    iconRight: { control: false },
    asChild: { control: false },
  },
})

// The states Kalka draws for every type.
const hover = { pseudo: { hover: true } }
const focus = { pseudo: { focusVisible: true } }
const pressed = { pseudo: { hover: true, active: true } }

// Default (Kalka Primary)
export const Default = meta.story()
export const DefaultHover = meta.story({ parameters: hover })
export const DefaultPressed = meta.story({ parameters: pressed })
export const DefaultFocus = meta.story({ parameters: focus })
export const DefaultDisabled = meta.story({ args: { disabled: true } })
export const DefaultLoading = meta.story({ args: { loading: true } })
export const DefaultIconLeft = meta.story({ args: { iconLeft: <PlusIcon /> } })
export const DefaultIconRight = meta.story({ args: { iconRight: <ArrowRightIcon /> } })

// Destructive: Primary in red
const destructive = { variant: 'destructive', children: buttonLabels.delete } as const
export const Destructive = meta.story({ args: destructive })
export const DestructiveHover = meta.story({ args: destructive, parameters: hover })
export const DestructivePressed = meta.story({ args: destructive, parameters: pressed })
export const DestructiveFocus = meta.story({ args: destructive, parameters: focus })
export const DestructiveDisabled = meta.story({ args: { ...destructive, disabled: true } })
export const DestructiveLoading = meta.story({ args: { ...destructive, loading: true } })
export const DestructiveIconLeft = meta.story({ args: { ...destructive, iconLeft: <Trash2Icon /> } })
export const DestructiveIconRight = meta.story({ args: { ...destructive, iconRight: <Trash2Icon /> } })

// Secondary: outlined in primary
const secondary = { variant: 'secondary', children: buttonLabels.draft } as const
export const Secondary = meta.story({ args: secondary })
export const SecondaryHover = meta.story({ args: secondary, parameters: hover })
export const SecondaryPressed = meta.story({ args: secondary, parameters: pressed })
export const SecondaryFocus = meta.story({ args: secondary, parameters: focus })
export const SecondaryDisabled = meta.story({ args: { ...secondary, disabled: true } })
export const SecondaryLoading = meta.story({ args: { ...secondary, loading: true } })
export const SecondaryIconLeft = meta.story({ args: { ...secondary, iconLeft: <PlusIcon /> } })
export const SecondaryIconRight = meta.story({ args: { ...secondary, iconRight: <ArrowRightIcon /> } })

// Tertiary: link style
const tertiary = { variant: 'tertiary', children: buttonLabels.view } as const
export const Tertiary = meta.story({ args: tertiary })
export const TertiaryHover = meta.story({ args: tertiary, parameters: hover })
export const TertiaryPressed = meta.story({ args: tertiary, parameters: pressed })
export const TertiaryFocus = meta.story({ args: tertiary, parameters: focus })
export const TertiaryDisabled = meta.story({ args: { ...tertiary, disabled: true } })
export const TertiaryLoading = meta.story({ args: { ...tertiary, loading: true } })
export const TertiaryIconLeft = meta.story({ args: { ...tertiary, iconLeft: <PlusIcon /> } })
export const TertiaryIconRight = meta.story({ args: { ...tertiary, iconRight: <ArrowRightIcon /> } })

function SaveDemo(props: React.ComponentProps<typeof Button>) {
  const [loading, setLoading] = useState(false)
  const [saves, setSaves] = useState(0)
  return (
    <div className="flex items-center gap-4">
      <Button
        {...props}
        loading={loading}
        onClick={() => {
          setSaves((n) => n + 1)
          setLoading(true)
          setTimeout(() => setLoading(false), 2000)
        }}
      />
      <span className="text-sm text-muted-foreground" role="status">
        Saved {saves} {saves === 1 ? 'time' : 'times'}
      </span>
    </div>
  )
}

/** Click to see the full loop: rest → loading (repeat clicks ignored) → rest. */
export const LoadingOnClick = meta.story({ render: (args) => <SaveDemo {...args} /> })

/** Repeat clicks, Enter and Space are ignored while loading, and focus stays on the button. */
export const LoadingBlocksRepeatClicks = meta.story({
  args: { loading: true },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: new RegExp(buttonLabels.save, 'i') })
    // Loading turns pointer events off; skip that check to prove the handler guard too.
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    await user.click(button)
    await user.dblClick(button)
    button.focus()
    await user.keyboard('{Enter}{ }')
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute('aria-busy', 'true')
  },
})
