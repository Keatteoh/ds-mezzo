import { useMemo, useRef, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../.storybook/preview'
import { ActiveFilters } from '@/components/molecules/active-filters'
import { SearchBar } from '@/components/molecules/search-bar'
import { DataTable } from '@/components/organisms/data-table'
import { FilterPanel } from '@/components/organisms/filter-panel'
import { emptyFilters, type FilterPanelValue } from '@/components/organisms/filter-panel-value'
import { purchaseOrders } from '@/prototype/purchase-orders'
import {
  purchaseOrderColumns,
  purchaseOrderCopy,
  purchaseOrderDefaultSort,
  type PurchaseOrder,
} from '@/prototype/purchase-order-columns'
import {
  designedComposedFilters,
  designedFilters,
  designedSearch,
  filterPurchaseOrders,
  purchaseOrderFilterChips,
  purchaseOrderNoMatches,
  purchaseOrderNoSearchMatches,
  purchaseOrderSearchCopy,
  purchaseOrderStatusOptions,
  purchaseOrderVendorOptions,
  removePurchaseOrderFilter,
} from '@/prototype/purchase-order-filters'

type PageProps = {
  initialSearch?: string
  initialFilters?: FilterPanelValue
  /** `sheet` for the 375 px frames, which are narrower than the window they run in. */
  layout?: 'auto' | 'sheet'
}

/**
 * A purchase order list page, as in the Kalka Search and filters frames. The page owns the search
 * text, the applied filters and the table's page; SearchBar, FilterPanel, ActiveFilters and
 * DataTable only show them and report changes. Every change starts the table on its first page.
 */
function PurchaseOrderList({ initialSearch = '', initialFilters = emptyFilters, layout = 'auto' }: PageProps) {
  const [search, setSearch] = useState(initialSearch)
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(0)
  const filtersTrigger = useRef<HTMLButtonElement>(null)
  const [frame, setFrame] = useState<HTMLDivElement | null>(null)

  const rows = useMemo(() => filterPurchaseOrders(purchaseOrders, search, filters), [search, filters])
  const chips = purchaseOrderFilterChips(filters)
  const noMatches = chips.length > 0 ? purchaseOrderNoMatches : purchaseOrderNoSearchMatches
  const narrow = layout === 'sheet'

  const changeSearch = (next: string) => {
    setSearch(next)
    setPage(0)
  }
  const changeFilters = (next: FilterPanelValue) => {
    setFilters(next)
    setPage(0)
  }

  return (
    <div
      ref={setFrame}
      className={
        narrow
          ? // The transform makes this frame the containing block of the fixed sheet.
            'relative flex min-h-[812px] w-[375px] flex-col overflow-hidden bg-background [transform:translateZ(0)]'
          : 'flex w-full max-w-[1088px] flex-col gap-4 bg-background p-6'
      }
    >
      <div className={narrow ? 'flex items-center gap-3 p-4' : 'flex items-center gap-3'}>
        <SearchBar
          label={purchaseOrderSearchCopy.label}
          placeholder={purchaseOrderSearchCopy.placeholder}
          value={search}
          onChange={changeSearch}
          className={narrow ? 'flex-1' : 'w-90'}
        />
        <FilterPanel
          value={filters}
          onApply={changeFilters}
          statusOptions={purchaseOrderStatusOptions}
          vendorOptions={purchaseOrderVendorOptions}
          layout={layout}
          container={narrow ? frame : undefined}
          triggerRef={filtersTrigger}
        />
      </div>
      <ActiveFilters
        filters={chips}
        onRemove={(id) => changeFilters(removePurchaseOrderFilter(filters, id))}
        onClearAll={() => changeFilters(emptyFilters)}
        returnFocusRef={filtersTrigger}
        className={narrow ? 'px-4 pb-4' : undefined}
      />
      <DataTable<PurchaseOrder>
        columns={purchaseOrderColumns}
        rows={rows}
        getRowId={(order) => order.id}
        getRowLabel={(order) => order.number}
        label={purchaseOrderCopy.label}
        defaultSort={purchaseOrderDefaultSort}
        page={page}
        onPageChange={setPage}
        empty={
          search || chips.length > 0
            ? {
                title: noMatches.title,
                description: noMatches.description,
                action: {
                  label: noMatches.clear,
                  variant: 'secondary',
                  onClick: () => {
                    changeSearch('')
                    changeFilters(emptyFilters)
                  },
                },
              }
            : purchaseOrderCopy.empty
        }
        className={narrow ? 'rounded-none' : undefined}
      />
    </div>
  )
}

// Docs: the component pages (SearchBar, FilterPanel, ActiveFilters, DataTable) cover each part;
// this page shows them working together.
const meta = preview.meta({
  title: 'Patterns/Search and filters',
  component: PurchaseOrderList,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    initialFilters: { control: false },
    layout: { control: false },
  },
})

const table = (canvasElement: HTMLElement) => within(canvasElement).getByRole('table', { name: 'Purchase orders' })
/** The body rows (the header row is left out). */
const bodyRows = (canvasElement: HTMLElement) => within(table(canvasElement)).getAllByRole('row').slice(1)
const search = (canvasElement: HTMLElement) =>
  within(canvasElement).getByRole('searchbox', { name: purchaseOrderSearchCopy.label })
const filtersTrigger = (canvasElement: HTMLElement) => within(canvasElement).getByRole('button', { name: /^Filters/ })
const chipGroup = (canvasElement: HTMLElement) => within(canvasElement).getByRole('group', { name: 'Active filters' })
const body = () => within(document.body)

/**
 * Kalka Search and filters / Desktop: "PO-2041" with In review and Approved. Four orders match:
 * the Kalka frame shows two, but the sample list also has PO-20411 and PO-20410.
 */
export const Desktop = meta.story({
  args: { initialSearch: designedSearch, initialFilters: designedComposedFilters },
  play: async ({ canvasElement }) => {
    await expect(bodyRows(canvasElement)).toHaveLength(4)
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters 2 applied')
    await expect(within(canvasElement).getByText('1–4 of 4')).toBeVisible()
  },
})

/** Kalka Search and filters / Mobile: the same page in 375 px; Filters opens a bottom sheet. */
export const Mobile = meta.story({
  args: { initialSearch: designedSearch, initialFilters: designedComposedFilters, layout: 'sheet' },
})

/** Nothing searched or filtered: all 30 orders, ten a page. */
export const Unfiltered = meta.story({
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('group', { name: 'Active filters' })).toBeNull()
    await expect(within(canvasElement).getByText('1–10 of 30')).toBeVisible()
  },
})

/** Search and filters that match nothing: the table's empty message, with a way out. */
export const NoMatches = meta.story({
  args: { initialSearch: 'Halden', initialFilters: { ...emptyFilters, statuses: ['overdue'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText(purchaseOrderNoMatches.title)).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: purchaseOrderNoMatches.clear }))
    await expect(search(canvasElement)).toHaveValue('')
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
  },
})

export const DesktopDark = meta.story({
  args: { initialSearch: designedSearch, initialFilters: designedComposedFilters },
  globals: { theme: 'dark' },
})
export const MobileDark = meta.story({
  args: { initialSearch: designedSearch, initialFilters: designedComposedFilters, layout: 'sheet' },
  globals: { theme: 'dark' },
})

// Behaviour.

/** Typing narrows the rows on every keystroke and starts on the first page; clearing brings them back. */
export const SearchNarrowsRows = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Start on page 2, to check a new search goes back to page 1.
    await userEvent.click(canvas.getByRole('button', { name: /next/i }))
    await expect(canvas.getByText('11–20 of 30')).toBeVisible()

    await userEvent.type(search(canvasElement), 'Northwind')
    await expect(bodyRows(canvasElement)).toHaveLength(1)
    await expect(bodyRows(canvasElement)[0]).toHaveTextContent('PO-20417')
    await expect(canvas.getByText('1–1 of 1')).toBeVisible()

    // Requester names match too.
    await userEvent.clear(search(canvasElement))
    await userEvent.type(search(canvasElement), 'mira')
    for (const row of bodyRows(canvasElement)) await expect(row).toHaveTextContent('Mira Okafor')

    await userEvent.keyboard('{Escape}')
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
  },
})

/** Applying a filter in the panel adds its chip, updates the count and filters the rows. */
export const ApplyAddsChip = meta.story({
  play: async ({ canvasElement }) => {
    await userEvent.click(filtersTrigger(canvasElement))
    const dialog = await body().findByRole('dialog', { name: 'Filters' })
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Overdue' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }))

    await expect(within(chipGroup(canvasElement)).getByRole('button', { name: 'Remove Status: Overdue' })).toBeVisible()
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters 1 applied')
    await waitFor(() => expect(filtersTrigger(canvasElement)).toHaveFocus())
    const rows = bodyRows(canvasElement)
    await expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) await expect(row).toHaveTextContent('Overdue')
  },
})

/** Removing a chip drops that filter and brings its rows back. */
export const RemoveChipRestoresRows = meta.story({
  args: { initialFilters: designedComposedFilters },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const filteredTotal = canvas.getByText(/of \d+$/).textContent
    await userEvent.click(within(chipGroup(canvasElement)).getByRole('button', { name: 'Remove Status: Approved' }))
    for (const row of bodyRows(canvasElement)) await expect(row).toHaveTextContent('In review')
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters 1 applied')
    // Focus moved to the chip left.
    await expect(within(chipGroup(canvasElement)).getByRole('button', { name: 'Remove Status: In review' })).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
    await expect(canvas.queryByText(filteredTotal!)).toBeNull()
    await expect(filtersTrigger(canvasElement)).toHaveFocus()
  },
})

/** Clear all removes every filter at once; the search text stays. */
export const ClearAllResets = meta.story({
  args: { initialFilters: designedFilters },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(bodyRows(canvasElement)).toHaveLength(1)
    await userEvent.click(within(chipGroup(canvasElement)).getByRole('button', { name: 'Clear all' }))
    await expect(canvas.queryByRole('group', { name: 'Active filters' })).toBeNull()
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters')
    await expect(filtersTrigger(canvasElement)).toHaveFocus()
    await expect(canvas.getByText('1–10 of 30')).toBeVisible()
  },
})
