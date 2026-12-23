import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { purchaseOrders, selectedPurchaseOrderIds } from '@/prototype/purchase-orders'
import { DataTable } from './data-table'

// Docs live in data-table.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/DataTable',
  component: DataTable,
  args: {
    rows: purchaseOrders,
    onView: fn(),
    onEdit: fn(),
    onDelete: fn(),
    onExportSelected: fn(),
    onDeleteSelected: fn(),
    onRetry: fn(),
    onSortChange: fn(),
    onSelectedIdsChange: fn(),
    onPageChange: fn(),
    onPageSizeChange: fn(),
  },
  argTypes: {
    density: { control: 'inline-radio', options: ['default', 'dense'] },
  },
  decorators: [
    (Story) => (
      <div className="bg-background p-6">
        <Story />
      </div>
    ),
  ],
})

const table = (canvasElement: HTMLElement) => within(canvasElement).getByRole('table', { name: 'Purchase orders' })
const rowOf = (canvasElement: HTMLElement, number: string) =>
  within(table(canvasElement)).getByRole('checkbox', { name: `Select ${number}` }).closest('tr')!

/** Ten rows, sorted by date, newest first. */
export const Default = meta.story()

/** Pointer over a row: the row turns bg/canvas. */
export const RowHover = meta.story({
  parameters: { pseudo: { hover: ['tbody tr:nth-child(2)'] } },
})

/** Two rows selected: they turn primary/subtle, the header box goes indeterminate and the bulk bar appears. */
export const Selection = meta.story({ args: { defaultSelectedIds: selectedPurchaseOrderIds } })

/** Every row on the page selected: the header box is checked. */
export const PageSelected = meta.story({
  args: { defaultSelectedIds: purchaseOrders.slice(0, 10).map((order) => order.id) },
})

/** Sorted by amount, smallest first. */
export const SortAscending = meta.story({ args: { defaultSort: { key: 'amount', direction: 'ascending' } } })

/** Sorted by amount, largest first. */
export const SortDescending = meta.story({ args: { defaultSort: { key: 'amount', direction: 'descending' } } })

/** No sort: rows in the order they came in, and every header shows the neutral up-down icon. */
export const Unsorted = meta.story({ args: { defaultSort: null } })

/** The row menu open on the second row: View, Edit and Delete, with the pressed trigger outlined. */
export const RowMenuOpen = meta.story({
  play: async ({ canvasElement }) => {
    const trigger = within(table(canvasElement)).getByRole('button', { name: 'Actions for PO-20416' })
    await userEvent.click(trigger)
    const menu = await within(document.body).findByRole('menu')
    await expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'View',
      'Edit',
      'Delete',
    ])
  },
})

/** No orders yet, with the button that makes one. */
export const Empty = meta.story({
  args: { rows: [], emptyAction: { label: 'New purchase order', onClick: fn() } },
})

/** Loading: skeleton rows at the real 52 px height, one per row on the page. */
export const Loading = meta.story({ args: { loading: true } })

/** The rows couldn't be loaded. */
export const ErrorState = meta.story({ name: 'Error', args: { error: true } })

/** Dense: 36 px rows and header, 12 px cell padding, small buttons. */
export const Dense = meta.story({ args: { density: 'dense' } })

/** Dense with two rows selected: the bulk bar uses small buttons too. */
export const DenseSelection = meta.story({ args: { density: 'dense', defaultSelectedIds: selectedPurchaseOrderIds } })

export const DenseLoading = meta.story({ args: { density: 'dense', loading: true } })

/** The same table in dark mode. */
export const DarkSelection = meta.story({
  args: { defaultSelectedIds: selectedPurchaseOrderIds },
  globals: { theme: 'dark' },
})

export const DarkDense = meta.story({ args: { density: 'dense' }, globals: { theme: 'dark' } })

// Interactions

/** Clicking a header sorts ascending, then descending, then back to unsorted; aria-sort follows. */
export const SortsByHeader = meta.story({
  play: async ({ args, canvasElement }) => {
    const header = within(table(canvasElement)).getByRole('columnheader', { name: /Amount/ })
    const button = within(header).getByRole('button')
    await expect(header).toHaveAttribute('aria-sort', 'none')
    await userEvent.click(button)
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
    await expect(args.onSortChange).toHaveBeenLastCalledWith({ key: 'amount', direction: 'ascending' })
    await userEvent.click(button)
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    await userEvent.click(button)
    await expect(header).toHaveAttribute('aria-sort', 'none')
    await expect(args.onSortChange).toHaveBeenLastCalledWith(null)
  },
})

/** Space toggles a row; the header box goes indeterminate, then selects the rest of the page. */
export const SelectsWithKeyboard = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvas.getByRole('checkbox', { name: 'Select PO-20416' })
    const all = canvas.getByRole('checkbox', { name: 'Select all on this page' })
    box.focus()
    await userEvent.keyboard(' ')
    await expect(box).toHaveAttribute('aria-checked', 'true')
    await expect(all).toHaveAttribute('aria-checked', 'mixed')
    await expect(rowOf(canvasElement, 'PO-20416')).toHaveAttribute('data-state', 'selected')
    await expect(canvas.getByText('1 selected')).toBeVisible()
    all.focus()
    await userEvent.keyboard(' ')
    await expect(all).toHaveAttribute('aria-checked', 'true')
    await expect(canvas.getByText('10 selected')).toBeVisible()
    await expect(args.onSelectedIdsChange).toHaveBeenCalledTimes(2)
  },
})

/** Bulk actions get the selected ids; Clear selection empties it and hides the bar. */
export const BulkActions = meta.story({
  args: { defaultSelectedIds: selectedPurchaseOrderIds },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }))
    await expect(args.onExportSelected).toHaveBeenCalledWith(selectedPurchaseOrderIds)
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
    await expect(args.onDeleteSelected).toHaveBeenCalledWith(selectedPurchaseOrderIds)
    await userEvent.click(canvas.getByRole('button', { name: 'Clear selection' }))
    await expect(canvas.queryByText('2 selected')).toBeNull()
  },
})

/** Enter opens the row menu, arrows move through it, Enter on Delete calls onDelete with the row. */
export const RowMenuWithKeyboard = meta.story({
  play: async ({ args, canvasElement }) => {
    const trigger = within(table(canvasElement)).getByRole('button', { name: 'Actions for PO-20417' })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const menu = await within(document.body).findByRole('menu')
    await waitFor(() => expect(within(menu).getByRole('menuitem', { name: 'View' })).toHaveFocus())
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    await expect(args.onDelete).toHaveBeenCalledWith(expect.objectContaining({ number: 'PO-20417' }))
    await waitFor(() => expect(trigger).toHaveFocus())
  },
})

/** Next and Previous move a page; the range text and the disabled ends follow. */
export const Pages = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const previous = canvas.getByRole('button', { name: 'Previous' })
    await expect(previous).toBeDisabled()
    await expect(canvas.getByText('1–10 of 46')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(canvas.getByText('11–20 of 46')).toBeVisible()
    await expect(args.onPageChange).toHaveBeenLastCalledWith(1)
    await expect(previous).toBeEnabled()
    await userEvent.click(previous)
    await expect(canvas.getByText('1–10 of 46')).toBeVisible()
  },
})

/** Try again calls onRetry. */
export const Retries = meta.story({
  args: { error: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent("Couldn't load purchase orders")
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledTimes(1)
  },
})
