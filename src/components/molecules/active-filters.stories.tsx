import type * as React from 'react'
import { useRef, useState } from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { Button } from '@/components/atoms/button'
import { designedFilters, purchaseOrderFilterChips } from '@/prototype/purchase-order-filters'
import { ActiveFilters, type ActiveFilter, type ActiveFiltersProps } from './active-filters'

const chips = purchaseOrderFilterChips(designedFilters)

/**
 * ActiveFilters is controlled, so each story keeps the chips in state, reports to the spies and
 * has a Filters button to take focus once the chips are gone.
 */
function ControlledActiveFilters({ filters: initial, onRemove, onClearAll, ...args }: ActiveFiltersProps) {
  const [filters, setFilters] = useState<ActiveFilter[]>(initial)
  const filtersButton = useRef<HTMLButtonElement>(null)
  return (
    <div className="flex flex-col items-start gap-4">
      <Button ref={filtersButton} variant="secondary">
        Filters
      </Button>
      <ActiveFilters
        {...args}
        filters={filters}
        returnFocusRef={filtersButton}
        onRemove={(id) => {
          setFilters((current) => current.filter((filter) => filter.id !== id))
          onRemove(id)
        }}
        onClearAll={() => {
          setFilters([])
          onClearAll()
        }}
      />
    </div>
  )
}

// Docs live in active-filters.mdx (usage, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Molecules/ActiveFilters',
  component: ActiveFilters,
  render: (args: ActiveFiltersProps) => <ControlledActiveFilters {...args} />,
  args: { filters: chips, onRemove: fn(), onClearAll: fn() },
  argTypes: {
    filters: { control: false },
    onRemove: { control: false },
    onClearAll: { control: false },
    returnFocusRef: { control: false },
    removeLabel: { control: false },
  },
})

/** 1040 px wide, the width of the Kalka desktop frames. */
const wide = (Story: () => React.ReactNode) => (
  <div className="w-full max-w-[1040px]">
    <Story />
  </div>
)

/** 375 px wide, as in the Kalka Active filters / Mobile frame. */
const narrow = (Story: () => React.ReactNode) => (
  <div className="w-full max-w-[375px]">
    <Story />
  </div>
)

const group = (canvasElement: HTMLElement) => within(canvasElement).getByRole('group', { name: 'Active filters' })
const removeButton = (canvasElement: HTMLElement, label: string) =>
  within(group(canvasElement)).getByRole('button', { name: `Remove ${label}` })

/** Kalka Active filters / Desktop: four chips, then Clear all, on one line. */
export const Desktop = meta.story({
  decorators: [wide],
  play: async ({ canvasElement }) => {
    const buttons = within(group(canvasElement)).getAllByRole('button')
    await expect(buttons.map((button) => button.getAttribute('aria-label') ?? button.textContent)).toEqual([
      'Remove Status: In review',
      'Remove Status: Approved',
      'Remove Vendor: Halden Office Co.',
      'Remove Amount: $1,000–$10,000',
      'Clear all',
    ])
  },
})

/** Kalka Active filters / Mobile: the chips wrap, and Clear all comes last. */
export const Mobile = meta.story({ decorators: [narrow] })

/** Kalka Filter chip, Hover: the Remove button fills with bg/surface. */
export const ChipHover = meta.story({
  args: { filters: chips.slice(1, 2) },
  parameters: { pseudo: { hover: ['[data-slot="filter-chip"] button'] } },
})

/** Kalka Filter chip, Focus: a 2 px focus ring around the Remove button. */
export const ChipFocus = meta.story({
  args: { filters: chips.slice(1, 2) },
  parameters: { pseudo: { focusVisible: ['[data-slot="filter-chip"] button'] } },
})

export const DesktopDark = meta.story({ decorators: [wide], globals: { theme: 'dark' } })
export const MobileDark = meta.story({ decorators: [narrow], globals: { theme: 'dark' } })

/** With no filters applied there is nothing to show, so nothing is rendered. */
export const NoFilters = meta.story({
  args: { filters: [] },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('group', { name: 'Active filters' })).toBeNull()
  },
})

// Behaviour.

/** Removing a chip moves focus to the chip that took its place, so Enter can keep removing. */
export const RemoveMovesFocus = meta.story({
  decorators: [wide],
  play: async ({ args, canvasElement }) => {
    await userEvent.click(removeButton(canvasElement, 'Status: Approved'))
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith('status:approved')
    await expect(removeButton(canvasElement, 'Vendor: Halden Office Co.')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onRemove).toHaveBeenLastCalledWith('vendor')
    await expect(removeButton(canvasElement, 'Amount: $1,000–$10,000')).toHaveFocus()
    // The last chip went, so focus moves back to the one before it.
    await userEvent.keyboard('{Enter}')
    await expect(removeButton(canvasElement, 'Status: In review')).toHaveFocus()
    // Removing the only chip left removes the group; focus goes to returnFocusRef.
    await userEvent.keyboard('{Enter}')
    await expect(within(canvasElement).queryByRole('group')).toBeNull()
    await expect(within(canvasElement).getByRole('button', { name: 'Filters' })).toHaveFocus()
  },
})

/** Clear all calls onClearAll once; focus goes to returnFocusRef. */
export const ClearAll = meta.story({
  decorators: [wide],
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(group(canvasElement)).getByRole('button', { name: 'Clear all' }))
    await expect(args.onClearAll).toHaveBeenCalledOnce()
    await expect(args.onRemove).not.toHaveBeenCalled()
    await expect(within(canvasElement).getByRole('button', { name: 'Filters' })).toHaveFocus()
  },
})

/** Tab goes through each chip's Remove button, then Clear all. */
export const KeyboardOrder = meta.story({
  args: { filters: chips.slice(0, 2) },
  play: async ({ canvasElement }) => {
    await userEvent.tab() // The Filters button in the story
    await userEvent.tab()
    await expect(removeButton(canvasElement, 'Status: In review')).toHaveFocus()
    await userEvent.tab()
    await expect(removeButton(canvasElement, 'Status: Approved')).toHaveFocus()
    await userEvent.tab()
    await expect(within(canvasElement).getByRole('button', { name: 'Clear all' })).toHaveFocus()
  },
})
