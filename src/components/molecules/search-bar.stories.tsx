import { useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { purchaseOrderSearchCopy as copy } from '@/prototype/purchase-order-filters'
import { SearchBar, type SearchBarProps } from './search-bar'

/** SearchBar is controlled, so each story keeps the text in state and reports changes to the spy. */
function ControlledSearchBar({ value: initial, onChange, ...args }: SearchBarProps) {
  const [value, setValue] = useState(initial)
  return (
    <SearchBar
      {...args}
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

// Docs live in search-bar.mdx (usage, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Molecules/SearchBar',
  component: SearchBar,
  render: (args: SearchBarProps) => <ControlledSearchBar {...args} />,
  args: {
    value: '',
    label: copy.label,
    placeholder: copy.placeholder,
    onChange: fn(),
  },
  argTypes: {
    // The stories keep the value in state; the control would only set where it starts.
    value: { control: 'text' },
    onChange: { control: false },
  },
  decorators: [
    // 320 px wide, as in the Kalka SearchBar frames.
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
})

const field = (canvasElement: HTMLElement) => within(canvasElement).getByRole('searchbox', { name: copy.label })

/** Kalka SearchBar / Empty: the placeholder, no clear button. */
export const Empty = meta.story({
  play: async ({ canvasElement }) => {
    await expect(field(canvasElement)).toHaveAttribute('placeholder', copy.placeholder)
    await expect(within(canvasElement).queryByRole('button', { name: 'Clear search' })).toBeNull()
  },
})

/** Kalka SearchBar / Filled: text, and the Clear search button. */
export const Filled = meta.story({
  args: { value: 'Halden' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Clear search' })).toBeVisible()
  },
})

/** Kalka SearchBar / Focus: the 2 px focus ring, from a keyboard Tab. */
export const Focus = meta.story({
  args: { value: 'Hald' },
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(field(canvasElement)).toHaveFocus()
  },
})

export const Disabled = meta.story({
  args: { value: 'Halden', disabled: true },
  play: async ({ canvasElement }) => {
    await expect(field(canvasElement)).toBeDisabled()
    await expect(within(canvasElement).queryByRole('button', { name: 'Clear search' })).toBeNull()
  },
})

export const FilledDark = meta.story({ args: { value: 'Halden' }, globals: { theme: 'dark' } })

// Behaviour.

/** onChange runs on every keystroke, with the whole text each time. */
export const ChangesOnEveryKeystroke = meta.story({
  play: async ({ args, canvasElement }) => {
    await userEvent.type(field(canvasElement), 'PO-1')
    await expect(args.onChange).toHaveBeenCalledTimes(4)
    await expect(args.onChange).toHaveBeenNthCalledWith(1, 'P')
    await expect(args.onChange).toHaveBeenLastCalledWith('PO-1')
  },
})

/** Escape clears the text; a second Escape on the empty field does nothing to it. */
export const EscapeClears = meta.story({
  args: { value: 'Halden' },
  play: async ({ args, canvasElement }) => {
    const input = field(canvasElement)
    await userEvent.click(input)
    await userEvent.keyboard('{Escape}')
    await expect(input).toHaveValue('')
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('')
    await userEvent.keyboard('{Escape}')
    await expect(args.onChange).toHaveBeenCalledOnce()
  },
})

/** Clear search empties the field and puts focus back in it, ready for the next search. */
export const ClearButton = meta.story({
  args: { value: 'Halden' },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Clear search' }))
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('')
    await expect(field(canvasElement)).toHaveValue('')
    await expect(field(canvasElement)).toHaveFocus()
    await expect(within(canvasElement).queryByRole('button', { name: 'Clear search' })).toBeNull()
  },
})

/** Tab reaches the field, then the Clear search button. */
export const KeyboardOrder = meta.story({
  args: { value: 'Halden' },
  play: async ({ args, canvasElement }) => {
    await userEvent.tab()
    await expect(field(canvasElement)).toHaveFocus()
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('button', { name: 'Clear search' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onChange).toHaveBeenCalledExactlyOnceWith('')
  },
})
