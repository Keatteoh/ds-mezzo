import { useId, useState } from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/atoms/alert-dialog'
import { deleteOrdersCopy } from '@/prototype/confirmations'
import { purchaseOrders, selectedPurchaseOrderIds } from '@/prototype/purchase-orders'
import {
  purchaseOrderBulkActions,
  purchaseOrderColumns,
  purchaseOrderCopy,
  purchaseOrderDefaultSort,
  purchaseOrderRowActions,
  type PurchaseOrder,
} from '@/prototype/purchase-order-columns'
import { DataTable, type DataTableProps, type DataTableSort } from './data-table'
import { Toaster } from './toast'
import { toast } from './toast-store'

type Args = DataTableProps<PurchaseOrder>
/** The spies inside the action lists, for the play tests. */
const spies = ({ rowActions = [], bulkActions = [], errorMessage }: Args) => {
  return {
    onView: rowActions[0].onSelect,
    onDelete: rowActions[2].onSelect,
    onExportSelected: bulkActions[0].onSelect,
    onDeleteSelected: bulkActions[1].onSelect,
    onRetry: errorMessage!.action!.onClick!,
  }
}

// Docs live in data-table.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/DataTable',
  // DataTable is generic; the stories use it with purchase orders.
  component: DataTable,
  render: (args: Args) => <DataTable {...args} />,
  args: {
    columns: purchaseOrderColumns,
    rows: purchaseOrders,
    getRowId: (order: PurchaseOrder) => order.id,
    getRowLabel: (order: PurchaseOrder) => order.number,
    label: purchaseOrderCopy.label,
    defaultSort: purchaseOrderDefaultSort,
    rowActions: purchaseOrderRowActions({ onView: fn(), onEdit: fn(), onDelete: fn() }),
    bulkActions: purchaseOrderBulkActions({ onExport: fn(), onDelete: fn() }),
    empty: purchaseOrderCopy.empty,
    errorMessage: { ...purchaseOrderCopy.error, action: { label: purchaseOrderCopy.retry, onClick: fn() } },
    onSortChange: fn(),
    onSelectedIdsChange: fn(),
    onPageChange: fn(),
    onPageSizeChange: fn(),
  },
  argTypes: {
    density: { control: 'inline-radio', options: ['default', 'dense'] },
    // Code, not settings: listed in the docs table without an editor.
    columns: { control: false },
    rows: { control: false },
    rowActions: { control: false },
    bulkActions: { control: false },
    empty: { control: false },
    errorMessage: { control: false },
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
  args: { rows: [], empty: { ...purchaseOrderCopy.empty, action: { label: purchaseOrderCopy.newOrder, onClick: fn() } } },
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

export const EmptyDark = meta.story({ args: Empty.input.args, globals: { theme: 'dark' } })

export const LoadingDark = meta.story({ args: Loading.input.args, globals: { theme: 'dark' } })

export const ErrorDark = meta.story({ name: 'Error dark', args: ErrorState.input.args, globals: { theme: 'dark' } })

export const RowMenuOpenDark = meta.story({ play: RowMenuOpen.input.play, globals: { theme: 'dark' } })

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

/** Enter and Space on a focused header sort it, the same as a click. */
export const SortsWithKeyboard = meta.story({
  play: async ({ canvasElement }) => {
    const header = within(table(canvasElement)).getByRole('columnheader', { name: /Vendor/ })
    within(header).getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    await expect(header).toHaveAttribute('aria-sort', 'ascending')
    await expect(within(table(canvasElement)).getAllByRole('row')[1]).toHaveTextContent('Ashby Workwear')
    await userEvent.keyboard(' ')
    await expect(header).toHaveAttribute('aria-sort', 'descending')
    // Date, the default sort, is now unsorted: one column at a time.
    const date = within(table(canvasElement)).getByRole('columnheader', { name: /Date/ })
    await expect(date).toHaveAttribute('aria-sort', 'none')
  },
})

/** Sorting from page 2 goes back to page 1. */
export const SortResetsPage = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(canvas.getByText('11–20 of 30')).toBeVisible()
    await userEvent.click(within(table(canvasElement)).getByRole('button', { name: /Amount/ }))
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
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
    const { onExportSelected, onDeleteSelected } = spies(args)
    await expect(onExportSelected).toHaveBeenCalledWith(
      selectedPurchaseOrderIds,
      selectedPurchaseOrderIds.map((id) => expect.objectContaining({ id }))
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))
    await expect(onDeleteSelected).toHaveBeenCalledWith(selectedPurchaseOrderIds, expect.any(Array))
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
    await expect(spies(args).onDelete).toHaveBeenCalledWith(expect.objectContaining({ number: 'PO-20417' }))
    await waitFor(() => expect(trigger).toHaveFocus())
  },
})

/** Next and Previous move a page; the range text and the disabled ends follow. */
export const Pages = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const previous = canvas.getByRole('button', { name: 'Previous' })
    await expect(previous).toBeDisabled()
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(canvas.getByText('11–20 of 30')).toBeVisible()
    await expect(args.onPageChange).toHaveBeenLastCalledWith(1)
    await expect(previous).toBeEnabled()
    await userEvent.click(previous)
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
  },
})

/** Rows per page: 25 shows 25 rows and goes back to page 1. */
export const ChangesPageSize = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await userEvent.click(canvas.getByRole('combobox', { name: 'Rows per page' }))
    await userEvent.click(await within(document.body).findByRole('option', { name: '25' }))
    await expect(canvas.getByText('1–25 of 30')).toBeVisible()
    await expect(args.onPageSizeChange).toHaveBeenLastCalledWith(25)
    await expect(args.onPageChange).toHaveBeenLastCalledWith(0)
    await expect(within(table(canvasElement)).getAllByRole('row')).toHaveLength(26)
  },
})

function ControlledTable(args: Args) {
  const [sort, setSort] = useState<DataTableSort>({ key: 'amount', direction: 'descending' })
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [page, setPage] = useState(0)
  return (
    <DataTable
      {...args}
      sort={sort}
      onSortChange={setSort}
      selectedIds={selectedIds}
      onSelectedIdsChange={setSelectedIds}
      page={page}
      onPageChange={setPage}
    />
  )
}

/** Controlled: the app owns sort, selection and page, and the table follows. */
export const Controlled = meta.story({
  render: (args) => <ControlledTable {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const amount = within(table(canvasElement)).getByRole('columnheader', { name: /Amount/ })
    await expect(amount).toHaveAttribute('aria-sort', 'descending')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select all on this page' }))
    await expect(canvas.getByText('10 selected')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(canvas.getByText('11–20 of 30')).toBeVisible()
    await expect(canvas.getByRole('checkbox', { name: 'Select all on this page' })).toHaveAttribute('aria-checked', 'false')
    await expect(canvas.getByText('10 selected')).toBeVisible()
  },
})

/** Try again calls onRetry. */
export const Retries = meta.story({
  args: { error: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent("Couldn't load purchase orders")
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(spies(args).onRetry).toHaveBeenCalledTimes(1)
  },
})

// Narrow screens: the Kalka DataTable / Mobile frames, at 375 px.

/**
 * 375 px wide, the width of the Kalka Mobile frames. Fixed, so a 375 px window with the canvas
 * padding doesn't squeeze it and change what fits. The layout follows the box, not the window.
 */
const narrow = (Story: () => React.ReactNode) => (
  <div className="w-[375px]">
    <Story />
  </div>
)

/** 1040 px wide, the width of the Kalka desktop frames, fixed so the desktop layout holds. */
const wide = (Story: () => React.ReactNode) => (
  <div className="w-[1040px]">
    <Story />
  </div>
)

const container = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('[data-slot="table-container"]')!
const dataTable = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('[data-slot="data-table"]')!
/** Scrolls the narrow table 228 px, to the Requester column, as in the Kalka mobile frames. */
const scrollToRequester = async (canvasElement: HTMLElement) => {
  container(canvasElement).scrollLeft = 228
  await waitFor(() => expect(dataTable(canvasElement)).toHaveAttribute('data-scrolled', 'true'))
}

/** Not scrolled yet: no edge shadow. The checkbox and PO number columns will stay put. */
export const MobileAtStart = meta.story({
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    await expect(dataTable(canvasElement)).toHaveAttribute('data-scrolled', 'false')
    // It scrolls sideways, so the scroll box takes keyboard focus.
    await expect(container(canvasElement)).toHaveAttribute('tabindex', '0')
  },
})

/** Scrolled 228 px: the rest of the row passes under the sticky columns, which cast the edge shadow. */
export const MobileScrolled = meta.story({
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    await scrollToRequester(canvasElement)
    // The checkbox and the order number haven't moved.
    const checkbox = within(container(canvasElement)).getByRole('checkbox', { name: 'Select PO-20417' })
    await expect(checkbox.getBoundingClientRect().left - container(canvasElement).getBoundingClientRect().left).toBeLessThan(52)
  },
})

/** The sticky checkbox still selects its row while the table is scrolled. */
export const MobileScrolledSelects = meta.story({
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    await scrollToRequester(canvasElement)
    const checkbox = within(container(canvasElement)).getByRole('checkbox', { name: 'Select PO-20417' })
    await userEvent.click(checkbox)
    await expect(checkbox).toHaveAttribute('aria-checked', 'true')
  },
})

/** The edge shadow in dark mode, black at 40%. */
export const MobileScrolledDark = meta.story({
  decorators: [narrow],
  globals: { theme: 'dark' },
  play: async ({ canvasElement }) => scrollToRequester(canvasElement),
})

/** Two rows selected: the bulk bar takes two lines, the count and Clear selection, then the actions. */
export const MobileSelection = meta.story({
  decorators: [narrow],
  args: { defaultSelectedIds: selectedPurchaseOrderIds },
  play: async ({ canvasElement }) => {
    await scrollToRequester(canvasElement)
    const canvas = within(canvasElement)
    const count = canvas.getByText('2 selected')
    const exportButton = canvas.getByRole('button', { name: 'Export' })
    await expect(exportButton.getBoundingClientRect().top).toBeGreaterThan(count.getBoundingClientRect().bottom)
    await expect(canvas.getByRole('button', { name: 'Delete' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'More actions' })).toBeNull()
  },
})

const fourBulkActions = () => [
  { label: 'Approve', onSelect: fn() },
  { label: 'Export', onSelect: fn() },
  { label: 'Archive', onSelect: fn() },
  { label: 'Delete', onSelect: fn(), destructive: true },
]

/**
 * Four actions don't fit in 375 px: Approve and Export stay, Archive and Delete move into the
 * More menu, Delete last after a separator.
 */
export const MobileBulkOverflow = meta.story({
  decorators: [narrow],
  args: { defaultSelectedIds: selectedPurchaseOrderIds, bulkActions: fourBulkActions() },
  play: async ({ canvasElement }) => {
    await scrollToRequester(canvasElement)
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Approve' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Export' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Archive' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }))
    const menu = await within(document.body).findByRole('menu')
    await expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Archive', 'Delete'])
    await expect(within(menu).getByRole('separator')).toBeInTheDocument()
  },
})

/** An action chosen from the More menu runs with the selected rows. */
export const MobileBulkOverflowRuns = meta.story({
  ...MobileBulkOverflow.input,
  args: { defaultSelectedIds: selectedPurchaseOrderIds, bulkActions: fourBulkActions() },
  play: async (context) => {
    await MobileBulkOverflow.input.play!(context)
    const menu = within(document.body).getByRole('menu')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Delete' }))
    await expect(context.args.bulkActions![3].onSelect).toHaveBeenCalledWith(selectedPurchaseOrderIds, expect.any(Array))
  },
})

/** The same four actions at 1040 px all fit, in order, with no More menu. */
export const BulkActionsFit = meta.story({
  decorators: [wide],
  args: { defaultSelectedIds: selectedPurchaseOrderIds, bulkActions: fourBulkActions() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const name of ['Approve', 'Export', 'Archive', 'Delete']) {
      await expect(canvas.getByRole('button', { name })).toBeVisible()
    }
    await expect(canvas.queryByRole('button', { name: 'More actions' })).toBeNull()
  },
})

/** Rows per page on one line; the range, Previous and Next on the next. */
export const MobilePagination = meta.story({
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const pageSize = canvas.getByRole('combobox', { name: 'Rows per page' })
    const next = canvas.getByRole('button', { name: 'Next' })
    await expect(next.getBoundingClientRect().top).toBeGreaterThan(pageSize.getBoundingClientRect().bottom)
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
  },
})

/** The message is centred in the 375 px that can be seen, not the full 1040 px table. */
export const MobileEmpty = meta.story({
  decorators: [narrow],
  args: { rows: [], empty: { ...purchaseOrderCopy.empty, action: { label: purchaseOrderCopy.newOrder, onClick: fn() } } },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: purchaseOrderCopy.newOrder })
    const box = container(canvasElement).getBoundingClientRect()
    const { left, right } = button.getBoundingClientRect()
    await expect(Math.abs((left + right) / 2 - (box.left + box.right) / 2)).toBeLessThan(2)
  },
})

export const MobileError = meta.story({ decorators: [narrow], args: { error: true } })

// Delete flow: the DataTable, AlertDialog and Toast together, wired the way a page would.

/**
 * A page that owns the rows. Delete, from a row menu or the bulk bar, asks first; confirming
 * removes the rows and shows a success toast whose Undo puts them back.
 */
function DeleteFlowPage(args: Args) {
  const [rows, setRows] = useState(purchaseOrders)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  // Kept after closing, so the dialog's text doesn't vanish while it fades out.
  const [pending, setPending] = useState<PurchaseOrder[]>([])
  const pageId = useId()
  const pageElement = () => document.getElementById(pageId)!
  // Where focus goes if they cancel: the button that asked.
  const [askedFrom, setAskedFrom] = useState<HTMLElement | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const copy = deleteOrdersCopy(pending.map((order) => order.number))

  const ask = (orders: PurchaseOrder[], from: HTMLElement | null) => {
    setAskedFrom(from)
    setConfirmed(false)
    setPending(orders)
    setOpen(true)
  }

  const askForRow = (order: PurchaseOrder) =>
    ask([order], pageElement().querySelector<HTMLElement>(`[aria-label="Actions for ${order.number}"]`))
  const askForSelection = (_ids: string[], orders: PurchaseOrder[]) =>
    ask(orders, document.activeElement as HTMLElement | null)

  const remove = () => {
    const deleted = pending
    const ids = new Set(deleted.map((order) => order.id))
    setConfirmed(true)
    setRows((current) => current.filter((order) => !ids.has(order.id)))
    setSelectedIds((current) => current.filter((id) => !ids.has(id)))
    toast({
      tone: 'success',
      ...copy.deleted,
      action: {
        ...copy.deleted.action,
        // Back in their old places: the sample list keeps the original order.
        onClick: () => setRows((current) => purchaseOrders.filter((order) => current.includes(order) || ids.has(order.id))),
      },
    })
  }

  return (
    <div id={pageId}>
      <DataTable
        {...args}
        rows={rows}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        rowActions={purchaseOrderRowActions({ onView: fn(), onEdit: fn(), onDelete: askForRow })}
        bulkActions={purchaseOrderBulkActions({ onExport: fn(), onDelete: askForSelection })}
      />
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent
          onCloseAutoFocus={(event) => {
            // The button that asked is gone after a delete, so focus moves to the table.
            event.preventDefault()
            const target = confirmed
              ? pageElement().querySelector<HTMLElement>('[aria-label="Select all on this page"]')
              : askedFrom
            target?.focus()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{copy.title}</AlertDialogTitle>
            <AlertDialogDescription>{copy.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>
              {copy.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Toaster />
    </div>
  )
}

/** Presses Tab (or Shift+Tab) until focus reaches the element, as a keyboard user would. */
const tabTo = async (element: HTMLElement, shift = false) => {
  for (let i = 0; i < 40 && document.activeElement !== element; i++) await userEvent.tab({ shift })
  await expect(element).toHaveFocus()
}

/**
 * Delete from the bulk bar or a row menu: the AlertDialog asks, confirming removes the rows and a
 * success toast offers Undo, which puts them back. The play test uses only the keyboard.
 */
export const DeleteFlow = meta.story({
  render: (args) => <DeleteFlowPage {...args} />,
  beforeEach: () => {
    toast.dismiss()
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement)
    const page = within(canvasElement.ownerDocument.body)
    const checkbox = (number: string) => canvas.getByRole('checkbox', { name: `Select ${number}` })

    await step('Select two rows with Space', async () => {
      await tabTo(checkbox('PO-20417'))
      await userEvent.keyboard(' ')
      await tabTo(checkbox('PO-20415'))
      await userEvent.keyboard(' ')
      await expect(canvas.getByText('2 selected')).toBeVisible()
    })

    await step('Delete from the bulk bar: the dialog asks, focus on Cancel', async () => {
      await tabTo(canvas.getByRole('button', { name: 'Delete' }), true)
      await userEvent.keyboard('{Enter}')
      const dialog = await page.findByRole('alertdialog', { name: 'Delete 2 purchase orders?' })
      await expect(dialog).toHaveAccessibleDescription(
        "PO-20417 and PO-20415 will be deleted for everyone. This can't be undone."
      )
      await waitFor(() => expect(page.getByRole('button', { name: 'Cancel' })).toHaveFocus())
    })

    await step('Confirm: the rows go and a success toast offers Undo', async () => {
      await userEvent.tab()
      await expect(page.getByRole('button', { name: 'Delete 2 orders' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(page.queryByRole('alertdialog')).toBeNull())
      await expect(canvas.queryByRole('checkbox', { name: 'Select PO-20417' })).toBeNull()
      await expect(canvas.queryByRole('checkbox', { name: 'Select PO-20415' })).toBeNull()
      await expect(canvas.getByText('1–10 of 28')).toBeVisible()
      await expect(canvas.getByRole('checkbox', { name: 'Select all on this page' })).toHaveFocus()
      await expect(await canvas.findByText('2 purchase orders deleted')).toBeVisible()
    })

    await step('Undo from the toast: F8, Tab to Undo, Enter', async () => {
      await userEvent.keyboard('[F8]')
      await userEvent.tab()
      await tabTo(canvas.getByRole('button', { name: 'Undo' }))
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(checkbox('PO-20417')).toBeInTheDocument())
      await expect(checkbox('PO-20415')).toBeInTheDocument()
      await expect(canvas.getByText('1–10 of 30')).toBeVisible()
    })

    await step('Delete from a row menu, then cancel: nothing changes, focus goes back', async () => {
      const actions = canvas.getByRole('button', { name: 'Actions for PO-20416' })
      await tabTo(actions)
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(page.getByRole('menuitem', { name: 'View' })).toHaveFocus())
      await userEvent.keyboard('{End}')
      await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await page.findByRole('alertdialog', { name: 'Delete PO-20416?' })
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(page.queryByRole('alertdialog')).toBeNull())
      await expect(actions).toHaveFocus()
      await expect(checkbox('PO-20416')).toBeInTheDocument()
    })

    await step('Delete from a row menu and confirm', async () => {
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(page.getByRole('menuitem', { name: 'View' })).toHaveFocus())
      await userEvent.keyboard('{End}{Enter}')
      await page.findByRole('alertdialog', { name: 'Delete PO-20416?' })
      await userEvent.tab()
      await expect(page.getByRole('button', { name: 'Delete order' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(canvas.queryByRole('checkbox', { name: 'Select PO-20416' })).toBeNull())
      await expect(await canvas.findByText('PO-20416 deleted')).toBeVisible()
    })
  },
})
