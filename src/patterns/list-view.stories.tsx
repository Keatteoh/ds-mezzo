import { useMemo, useRef, useState } from 'react'
import { Archive } from 'lucide-react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../.storybook/preview'
import { TooltipProvider } from '@/components/atoms/tooltip'
import { ActiveFilters } from '@/components/molecules/active-filters'
import { SearchBar } from '@/components/molecules/search-bar'
import { DataTable } from '@/components/organisms/data-table'
import { FilterPanel } from '@/components/organisms/filter-panel'
import { emptyFilters, type FilterPanelValue } from '@/components/organisms/filter-panel-value'
import { PageHeader } from '@/components/organisms/page-header'
import { Toast, Toaster, ToastProvider, ToastViewport } from '@/components/organisms/toast'
import { toast } from '@/components/organisms/toast-store'
import { purchaseOrdersListHeader } from '@/prototype/page-headers'
import {
  purchaseOrderBulkActions,
  purchaseOrderColumns,
  purchaseOrderCopy,
  purchaseOrderDefaultSort,
  purchaseOrderRowActions,
  type PurchaseOrder,
} from '@/prototype/purchase-order-columns'
import {
  filterPurchaseOrders,
  purchaseOrderFilterChips,
  purchaseOrderNoMatches,
  purchaseOrderNoSearchMatches,
  purchaseOrderSearchCopy,
  purchaseOrderStatusOptions,
  purchaseOrderVendorOptions,
  removePurchaseOrderFilter,
} from '@/prototype/purchase-order-filters'
import { purchaseOrders } from '@/prototype/purchase-orders'
import { toastMessages } from '@/prototype/toasts'
import { ListView } from './list-view'

type PageProps = {
  /** What the list is doing. Try again moves `error` on to `ready`. */
  state?: 'ready' | 'loading' | 'error'
  initialSearch?: string
  initialFilters?: FilterPanelValue
  /** `phone` draws the page in a 375 x 812 frame, which is narrower than the window it runs in. */
  viewport?: 'desktop' | 'phone'
  /** Kalka Viewport "w/ Toast" or "no Toast": show the Order archived toast, and keep it open. */
  withToast?: boolean
  /** Names the toast region, which must be unique on the docs page. */
  toastLabel?: string
  onNew?: () => void
}

const noop = () => {}

/**
 * The purchase order list. The page owns the search, the applied filters, the rows and the table's
 * page; ListView places the parts. Every change to the search or filters goes back to page 1.
 */
function PurchaseOrderListPage({
  state: initialState = 'ready',
  initialSearch = '',
  initialFilters = emptyFilters,
  viewport = 'desktop',
  withToast = false,
  toastLabel = 'Notifications ({hotkey})',
  onNew = noop,
}: PageProps) {
  const [state, setState] = useState(initialState)
  const [orders, setOrders] = useState<PurchaseOrder[]>(purchaseOrders)
  const [search, setSearch] = useState(initialSearch)
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(0)
  const filtersTrigger = useRef<HTMLButtonElement>(null)
  const [frame, setFrame] = useState<HTMLDivElement | null>(null)
  const phone = viewport === 'phone'

  const rows = useMemo(() => filterPurchaseOrders(orders, search, filters), [orders, search, filters])
  const chips = purchaseOrderFilterChips(filters)
  const noMatches = chips.length > 0 ? purchaseOrderNoMatches : purchaseOrderNoSearchMatches

  const changeSearch = (next: string) => {
    setSearch(next)
    setPage(0)
  }
  const changeFilters = (next: FilterPanelValue) => {
    setFilters(next)
    setPage(0)
  }
  const clearSearchAndFilters = () => {
    changeSearch('')
    changeFilters(emptyFilters)
    // The button that was pressed goes away with the message, so focus moves to what it cleared.
    if (chips.length > 0) filtersTrigger.current?.focus()
    else frame?.querySelector<HTMLInputElement>('[data-slot=search-bar] input')?.focus()
  }
  const archive = (order: PurchaseOrder) => {
    setOrders((previous) => previous.filter((other) => other.id !== order.id))
    toast({
      ...toastMessages.neutral,
      action: { ...toastMessages.neutral.action, onClick: () => setOrders((previous) => [...previous, order]) },
    })
  }

  return (
    <div
      ref={setFrame}
      // The transform makes this frame the containing block of the fixed toasts and sheet.
      className={
        phone
          ? 'relative h-[812px] w-[375px] overflow-hidden bg-background [transform:translateZ(0)]'
          : 'relative max-w-[1088px] [transform:translateZ(0)]'
      }
    >
      <ListView
        // On the phone the page scrolls inside the frame, under the toasts and the sheet.
        className={phone ? 'h-full overflow-y-auto [scrollbar-width:none]' : undefined}
        header={
          <PageHeader
            title={purchaseOrdersListHeader.title}
            breadcrumbs={purchaseOrdersListHeader.breadcrumbs}
            description={purchaseOrdersListHeader.description}
            primaryAction={{ label: purchaseOrdersListHeader.primaryLabel, onSelect: onNew }}
          />
        }
        toolbar={
          <>
            <SearchBar
              label={purchaseOrderSearchCopy.label}
              placeholder={purchaseOrderSearchCopy.placeholder}
              value={search}
              onChange={changeSearch}
            />
            <FilterPanel
              value={filters}
              onApply={changeFilters}
              statusOptions={purchaseOrderStatusOptions}
              vendorOptions={purchaseOrderVendorOptions}
              layout={phone ? 'sheet' : 'auto'}
              trigger="auto"
              container={phone ? frame : undefined}
              triggerRef={filtersTrigger}
            />
          </>
        }
        activeFilters={
          <ActiveFilters
            filters={chips}
            onRemove={(id) => changeFilters(removePurchaseOrderFilter(filters, id))}
            onClearAll={() => changeFilters(emptyFilters)}
            returnFocusRef={filtersTrigger}
          />
        }
        toastRegion={
          withToast ? (
            <ToastProvider>
              <Toast
                {...toastMessages.neutral}
                action={{ ...toastMessages.neutral.action, onClick: noop }}
                duration={Infinity}
              />
              <ToastViewport label={toastLabel} />
            </ToastProvider>
          ) : undefined
        }
      >
        <DataTable<PurchaseOrder>
          columns={purchaseOrderColumns}
          rows={rows}
          getRowId={(order) => order.id}
          getRowLabel={(order) => order.number}
          label={purchaseOrderCopy.label}
          defaultSort={purchaseOrderDefaultSort}
          rowActions={[
            { label: 'Archive', icon: Archive, onSelect: archive },
            ...purchaseOrderRowActions({ onView: noop, onEdit: noop, onDelete: noop }),
          ]}
          bulkActions={purchaseOrderBulkActions({ onExport: noop, onDelete: noop })}
          page={page}
          onPageChange={setPage}
          loading={state === 'loading'}
          error={state === 'error'}
          errorMessage={{
            ...purchaseOrderCopy.error,
            action: { label: purchaseOrderCopy.retry, onClick: () => setState('ready') },
          }}
          empty={
            search || chips.length > 0
              ? {
                  title: noMatches.title,
                  description: noMatches.description,
                  action: {
                    label: noMatches.clear,
                    variant: 'secondary',
                    onClick: clearSearchAndFilters,
                  },
                }
              : purchaseOrderCopy.empty
          }
        />
      </ListView>
    </div>
  )
}

// Docs live in list-view.mdx (usage, layout, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Patterns/ListView',
  component: PurchaseOrderListPage,
  parameters: { layout: 'fullscreen' },
  args: { onNew: fn() },
  render: (args: PageProps, { name }) => (
    <TooltipProvider>
      <PurchaseOrderListPage {...args} toastLabel={`${name} notifications ({hotkey})`} />
    </TooltipProvider>
  ),
  argTypes: {
    state: { control: false },
    viewport: { control: false },
    withToast: { control: 'boolean' },
  },
  // toast() keeps its list for the whole page, so close what an earlier story left open.
  beforeEach: () => {
    toast.dismiss()
  },
})

/** The Kalka no-results frames: "Halden", Overdue and Orbit Cleaning Services. Nothing matches. */
const noResults: PageProps = {
  initialSearch: 'Halden',
  initialFilters: { ...emptyFilters, statuses: ['overdue'], vendor: 'Orbit Cleaning Services' },
}

const search = (canvasElement: HTMLElement) =>
  within(canvasElement).getByRole('searchbox', { name: purchaseOrderSearchCopy.label })
const filtersTrigger = (canvasElement: HTMLElement) => within(canvasElement).getByRole('button', { name: /^Filters/ })
const chipGroup = (canvasElement: HTMLElement) => within(canvasElement).queryByRole('group', { name: 'Active filters' })
const clearFilters = (canvasElement: HTMLElement) =>
  within(canvasElement).getByRole('button', { name: purchaseOrderNoMatches.clear })

// The Kalka frames, without and then with a toast.

/** Kalka ListView / Desktop / Default: all 30 orders, ten a page. */
export const Desktop = meta.story({
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 1, name: 'Purchase orders' })).toBeVisible()
    await expect(filtersTrigger(canvasElement)).toHaveTextContent('Filters')
    await expect(chipGroup(canvasElement)).toBeNull()
    await expect(within(canvasElement).getByText('1–10 of 30')).toBeVisible()
  },
})

/** Kalka ListView / Desktop / No results. */
export const DesktopNoResults = meta.story({
  args: noResults,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No purchase orders match these filters')).toBeVisible()
    await expect(clearFilters(canvasElement)).toHaveAttribute('data-variant', 'secondary')
  },
})

/** Kalka ListView / Desktop / Loading: search and filters stay usable. */
export const DesktopLoading = meta.story({ args: { state: 'loading' } })

/** Kalka ListView / Desktop / Error: Try again loads the orders. */
export const DesktopError = meta.story({ args: { state: 'error' } })

/** Kalka ListView / Desktop with the toast, bottom right. */
export const DesktopWithToast = meta.story({ args: { withToast: true } })

/** Kalka ListView / Phone / Default: Filters is an icon button. */
export const Phone = meta.story({
  args: { viewport: 'phone' },
  play: async ({ canvasElement }) => {
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters')
    await expect(filtersTrigger(canvasElement).getBoundingClientRect().width).toBe(44)
  },
})

/** Kalka ListView / Phone / No results: the count sits on the icon button's corner. */
export const PhoneNoResults = meta.story({
  args: { ...noResults, viewport: 'phone' },
  play: async ({ canvasElement }) => {
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters 2 applied')
  },
})

/** Kalka ListView / Phone / Loading. */
export const PhoneLoading = meta.story({ args: { state: 'loading', viewport: 'phone' } })

/** Kalka ListView / Phone / Error. */
export const PhoneError = meta.story({ args: { state: 'error', viewport: 'phone' } })

/** Kalka ListView / Phone with the toast. It can cover part of the page until it closes. */
export const PhoneWithToast = meta.story({ args: { ...noResults, viewport: 'phone', withToast: true } })

const dark = { theme: 'dark' }
export const DesktopDark = meta.story({ globals: dark })
export const DesktopNoResultsDark = meta.story({ args: noResults, globals: dark })
export const DesktopLoadingDark = meta.story({ args: { state: 'loading' }, globals: dark })
export const DesktopErrorDark = meta.story({ args: { state: 'error' }, globals: dark })
export const PhoneDark = meta.story({ args: { viewport: 'phone' }, globals: dark })
export const PhoneNoResultsDark = meta.story({
  args: { ...noResults, viewport: 'phone', withToast: true },
  globals: dark,
})

// Behaviour.

/** Clear filters, in the message, resets the search text and the filters. */
export const ClearFiltersResetsBoth = meta.story({
  args: noResults,
  play: async ({ canvasElement }) => {
    clearFilters(canvasElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect(search(canvasElement)).toHaveValue('')
    await expect(chipGroup(canvasElement)).toBeNull()
    await expect(within(canvasElement).getByText('1–10 of 30')).toBeVisible()
    await expect(filtersTrigger(canvasElement)).toHaveFocus()
  },
})

/** With only a search, the message is about the search, and Clear search returns to the field. */
export const SearchNoResults = meta.story({
  args: { initialSearch: 'Haldne' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('No purchase orders match your search')).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  },
})

export const SearchNoResultsDark = meta.story({ args: { initialSearch: 'Haldne' }, globals: dark })

export const ClearSearchReturnsToField = meta.story({
  args: { initialSearch: 'Haldne' },
  play: async ({ canvasElement }) => {
    const message = within(canvasElement).getByText('No purchase orders match your search').parentElement!
    within(message).getByRole('button', { name: 'Clear search' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(search(canvasElement)).toHaveValue('')
    await expect(search(canvasElement)).toHaveFocus()
    await expect(within(canvasElement).getByText('1–10 of 30')).toBeVisible()
  },
})

/** Clear all, beside the chips, removes the chips and leaves the search text. */
export const ClearAllKeepsSearch = meta.story({
  args: noResults,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(chipGroup(canvasElement)!).getByRole('button', { name: 'Clear all' }))
    await expect(chipGroup(canvasElement)).toBeNull()
    await expect(search(canvasElement)).toHaveValue('Halden')
    const table = within(canvasElement).getByRole('table', { name: 'Purchase orders' })
    for (const row of within(table).getAllByRole('row').slice(1)) await expect(row).toHaveTextContent('Halden')
    await expect(filtersTrigger(canvasElement)).toHaveFocus()
  },
})

/** Try again loads the list. */
export const RetryLoadsList = meta.story({
  args: { state: 'error' },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Try again' }))
    await expect(within(canvasElement).getByText('1–10 of 30')).toBeVisible()
  },
})

/** On a phone, Filters opens the bottom sheet; applying adds a chip and the count. */
export const PhoneApplyFilter = meta.story({
  args: { viewport: 'phone' },
  play: async ({ canvasElement }) => {
    await userEvent.click(filtersTrigger(canvasElement))
    const sheet = await within(document.body).findByRole('dialog', { name: 'Filters' })
    await userEvent.click(within(sheet).getByRole('checkbox', { name: 'Overdue' }))
    await userEvent.click(within(sheet).getByRole('button', { name: 'Apply' }))
    await waitFor(() => expect(filtersTrigger(canvasElement)).toHaveFocus())
    await expect(filtersTrigger(canvasElement)).toHaveAccessibleName('Filters 1 applied')
    await expect(chipGroup(canvasElement)).toHaveTextContent('Status: Overdue')
  },
})

/** Archiving an order from its row menu shows the toast; Undo brings the order back. */
export const ArchiveShowsToast = meta.story({
  // Here the Toaster is at the app's root, so the toastRegion slot stays empty.
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Actions for PO-20417' }))
    await userEvent.click(await within(document.body).findByRole('menuitem', { name: 'Archive' }))
    await expect(await canvas.findByText('1–10 of 29')).toBeVisible()
    await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }))
    await expect(await canvas.findByText('1–10 of 30')).toBeVisible()
  },
})
