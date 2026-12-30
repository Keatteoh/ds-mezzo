import { useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import {
  designedFilters,
  purchaseOrderStatusOptions,
  purchaseOrderVendorOptions,
} from '@/prototype/purchase-order-filters'
import { FilterPanel, type FilterPanelProps } from './filter-panel'
import { emptyFilters, type FilterPanelValue } from './filter-panel-value'

/**
 * FilterPanel is controlled, so each story keeps the applied filters in state and reports Apply to
 * the spy. The mobile stories draw the sheet in a 375 x 812 frame: the transform makes the frame the
 * containing block of the fixed sheet.
 */
function ControlledFilterPanel({ value: initial, onApply, frame, ...args }: FilterPanelProps & { frame?: 'mobile' }) {
  const [value, setValue] = useState<FilterPanelValue>(initial)
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const panel = (
    <FilterPanel
      {...args}
      container={frame === 'mobile' ? container : undefined}
      value={value}
      onApply={(next) => {
        setValue(next)
        onApply(next)
      }}
    />
  )
  if (frame !== 'mobile') return <div className="min-h-[720px]">{panel}</div>
  return (
    <div
      ref={setContainer}
      className="relative h-[812px] w-[375px] overflow-hidden rounded-md bg-background p-4 [transform:translateZ(0)]"
    >
      {container && panel}
    </div>
  )
}

type Args = FilterPanelProps & { frame?: 'mobile' }

// Docs live in filter-panel.mdx (usage, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/FilterPanel',
  component: FilterPanel,
  render: (args: Args) => <ControlledFilterPanel {...args} />,
  args: {
    value: emptyFilters,
    statusOptions: purchaseOrderStatusOptions,
    vendorOptions: purchaseOrderVendorOptions,
    layout: 'popover',
    onApply: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    value: { control: false },
    statusOptions: { control: false },
    vendorOptions: { control: false },
    labels: { control: false },
    formatAmount: { control: false },
    container: { control: false },
    triggerRef: { control: false },
    // The trigger opens and closes the panel; a fixed `open` would leave it stuck, and
    // `defaultOpen` only sets how a story starts.
    open: { control: false },
    defaultOpen: { control: false },
    layout: { control: 'inline-radio', options: ['auto', 'popover', 'sheet'] },
    trigger: { control: 'inline-radio', options: ['auto', 'label', 'icon'] },
  },
})

const body = () => within(document.body)
const trigger = (canvasElement: HTMLElement) => within(canvasElement).getByRole('button', { name: /^Filters/ })
const panel = () => body().findByRole('dialog', { name: 'Filters' })
const checkbox = (name: string) => body().getByRole('checkbox', { name })

// The Kalka frames.

/** Kalka Filter trigger / Default: no filters applied, so no count. */
export const TriggerDefault = meta.story({
  play: async ({ canvasElement }) => {
    await expect(trigger(canvasElement)).toHaveAccessibleName('Filters')
  },
})

/** Kalka Filter trigger / Active: the count is the number of chips (two statuses, vendor, amount). */
export const TriggerActive = meta.story({
  args: { value: designedFilters },
  play: async ({ canvasElement }) => {
    await expect(trigger(canvasElement)).toHaveAccessibleName('Filters 4 applied')
  },
})

/** Kalka ListView / Phone: only the icon, with the count on its corner. The name is unchanged. */
export const TriggerIcon = meta.story({
  args: { value: designedFilters, trigger: 'icon' },
  // The docs canvas is short: only the trigger matters here.
  play: async ({ canvasElement }) => {
    await expect(trigger(canvasElement)).toHaveAccessibleName('Filters 4 applied')
    await expect(trigger(canvasElement).getBoundingClientRect().width).toBe(44)
  },
})

export const TriggerIconNoFilters = meta.story({
  args: { trigger: 'icon' },
  play: async ({ canvasElement }) => {
    await expect(trigger(canvasElement)).toHaveAccessibleName('Filters')
  },
})

export const TriggerIconDark = meta.story({ ...TriggerIcon.input, globals: { theme: 'dark' } })

/** Kalka FilterPanel / Desktop and Filter trigger / Open: the popover under the trigger. */
export const Desktop = meta.story({
  args: { value: designedFilters, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const dialog = await panel()
    await expect(trigger(canvasElement)).toHaveAttribute('aria-expanded', 'true')
    await expect(checkbox('In review')).toBeChecked()
    await expect(checkbox('Approved')).toBeChecked()
    await expect(checkbox('Draft')).not.toBeChecked()
    await expect(within(dialog).getByRole('combobox', { name: 'Vendor' })).toHaveTextContent('Halden Office Co.')
    await expect(within(dialog).getByRole('textbox', { name: 'Min amount' })).toHaveValue('$1,000')
    await expect(within(dialog).getByRole('textbox', { name: 'Max amount' })).toHaveValue('$10,000')
    // No close button on desktop: Escape and clicking outside close it.
    await expect(within(dialog).queryByRole('button', { name: 'Close filters' })).toBeNull()
  },
})

/** Kalka FilterPanel / Mobile: a bottom sheet over the scrim, statuses in one column. */
export const Mobile = meta.story({
  args: { value: designedFilters, defaultOpen: true, layout: 'sheet', frame: 'mobile' },
  play: async () => {
    const dialog = await panel()
    await expect(within(dialog).getByRole('button', { name: 'Close filters' })).toBeVisible()
  },
})

export const DesktopDark = meta.story({
  args: { value: designedFilters, defaultOpen: true },
  globals: { theme: 'dark' },
})
export const MobileDark = meta.story({
  args: { value: designedFilters, defaultOpen: true, layout: 'sheet', frame: 'mobile' },
  globals: { theme: 'dark' },
})

export const TriggerActiveDark = meta.story({ ...TriggerActive.input, globals: { theme: 'dark' } })

// Behaviour.

/** Enter opens the panel with focus inside; Escape closes it and returns focus to the trigger. */
export const KeyboardOpenAndClose = meta.story({
  play: async ({ args, canvasElement }) => {
    await userEvent.tab()
    await expect(trigger(canvasElement)).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const dialog = await panel()
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull())
    await expect(trigger(canvasElement)).toHaveFocus()
    await expect(args.onApply).not.toHaveBeenCalled()
  },
})

/** Apply sends the panel's filters, statuses in list order, and closes it. */
export const Apply = meta.story({
  play: async ({ args, canvasElement }) => {
    await userEvent.click(trigger(canvasElement))
    const dialog = await panel()
    await userEvent.click(checkbox('Overdue'))
    await userEvent.click(checkbox('Draft'))
    await userEvent.click(within(dialog).getByRole('combobox', { name: 'Vendor' }))
    await userEvent.click(await body().findByRole('option', { name: 'Halden Office Co.' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Min amount' }), '500')
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Max amount' }), '2,500.50')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }))
    await expect(args.onApply).toHaveBeenCalledExactlyOnceWith({
      statuses: ['draft', 'overdue'],
      vendor: 'Halden Office Co.',
      minAmount: 500,
      maxAmount: 2500.5,
    })
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull())
    await expect(trigger(canvasElement)).toHaveAccessibleName('Filters 4 applied')
  },
})

/** Reset clears every field but applies nothing; Apply then clears the filters. */
export const Reset = meta.story({
  args: { value: designedFilters },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(trigger(canvasElement))
    const dialog = await panel()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Reset' }))
    await expect(checkbox('In review')).not.toBeChecked()
    await expect(within(dialog).getByRole('combobox', { name: 'Vendor' })).toHaveTextContent('Any vendor')
    await expect(within(dialog).getByRole('textbox', { name: 'Min amount' })).toHaveValue('')
    await expect(args.onApply).not.toHaveBeenCalled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }))
    await expect(args.onApply).toHaveBeenCalledExactlyOnceWith(emptyFilters)
    await expect(trigger(canvasElement)).toHaveAccessibleName('Filters')
  },
})

/** Changes are a draft: closing without Apply drops them, and the panel reopens as applied. */
export const CloseDiscardsChanges = meta.story({
  args: { value: designedFilters },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(trigger(canvasElement))
    await panel()
    await userEvent.click(checkbox('In review'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull())
    await userEvent.click(trigger(canvasElement))
    await panel()
    await expect(checkbox('In review')).toBeChecked()
    await expect(args.onApply).not.toHaveBeenCalled()
  },
})

/** A max below the min isn't applied: the error shows under Max and focus moves there. */
/** Max less than Min: Apply does nothing, and the error shows under Max with focus on it. */
export const RangeError = meta.story({
  play: async ({ args, canvasElement }) => {
    await userEvent.click(trigger(canvasElement))
    const dialog = await panel()
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Min amount' }), '5000')
    const max = within(dialog).getByRole('textbox', { name: 'Max amount' })
    await userEvent.type(max, '100')
    await userEvent.keyboard('{Enter}')
    await expect(args.onApply).not.toHaveBeenCalled()
    await expect(max).toHaveAttribute('aria-invalid', 'true')
    await expect(max).toHaveAccessibleDescription('Enter an amount at least as large as the min amount.')
    await expect(max).toHaveFocus()
  },
})

/** Fixing the amount clears the error as you type. */
export const FixingClearsRangeError = meta.story({
  play: async (context) => {
    await RangeError.input.play!(context)
    const max = within(await panel()).getByRole('textbox', { name: 'Max amount' })
    await userEvent.clear(max)
    await userEvent.type(max, '9000')
    await expect(max).not.toHaveAttribute('aria-invalid')
  },
})

export const RangeErrorDark = meta.story({ ...RangeError.input, globals: { theme: 'dark' } })

/** On a phone the sheet's Close button closes it without applying. */
export const MobileClose = meta.story({
  args: { value: designedFilters, layout: 'sheet', frame: 'mobile' },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(trigger(canvasElement))
    const dialog = await panel()
    await expect(within(dialog).getByRole('checkbox', { name: 'Approved' })).toBeChecked()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close filters' }))
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull())
    await expect(args.onApply).not.toHaveBeenCalled()
    await expect(trigger(canvasElement)).toHaveFocus()
  },
})
