import type { ActiveFilter } from '@/components/molecules/active-filters'
import type { FilterPanelOption, FilterPanelValue } from '@/components/organisms/filter-panel-value'
import { purchaseOrders } from './purchase-orders'
import { statusBadges, type PurchaseOrder, type PurchaseOrderStatus } from './purchase-order-columns'

/**
 * Search and filters for the sample purchase orders, as in the Kalka Search and filters frames:
 * the options the FilterPanel offers, the filtering itself, and the chip labels. An app does the
 * same on its server or wherever its data lives.
 */

export const purchaseOrderSearchCopy = {
  label: 'Search purchase orders',
  placeholder: 'Search purchase orders',
} as const

/** Every status, in the order the badges are listed. */
export const purchaseOrderStatusOptions: FilterPanelOption[] = (
  Object.entries(statusBadges) as [PurchaseOrderStatus, (typeof statusBadges)[PurchaseOrderStatus]][]
).map(([value, badge]) => ({ value, label: badge.label }))

/** Every vendor in the sample orders, A to Z. */
export const purchaseOrderVendorOptions: FilterPanelOption[] = [...new Set(purchaseOrders.map((order) => order.vendor))]
  .sort((a, b) => a.localeCompare(b))
  .map((vendor) => ({ value: vendor, label: vendor }))

/** The Kalka FilterPanel frames: In review and Approved, Halden Office Co., $1,000 to $10,000. */
export const designedFilters: FilterPanelValue = {
  statuses: ['in-review', 'approved'],
  vendor: 'Halden Office Co.',
  minAmount: 1000,
  maxAmount: 10000,
}

/** The composed Kalka frames: "PO-2041" with In review and Approved. */
export const designedSearch = 'PO-2041'
export const designedComposedFilters: FilterPanelValue = {
  statuses: ['in-review', 'approved'],
  vendor: null,
  minAmount: null,
  maxAmount: null,
}

/**
 * Orders matching the search text (in the PO number, vendor or requester, ignoring case) and every
 * filter. Statuses match any of those picked; amounts include both ends.
 */
export function filterPurchaseOrders(orders: PurchaseOrder[], search: string, filters: FilterPanelValue) {
  const query = search.trim().toLowerCase()
  return orders.filter(
    (order) =>
      (query === '' ||
        [order.number, order.vendor, order.requester.name].some((text) => text.toLowerCase().includes(query))) &&
      (filters.statuses.length === 0 || filters.statuses.includes(order.status)) &&
      (filters.vendor === null || order.vendor === filters.vendor) &&
      (filters.minAmount === null || order.amount >= filters.minAmount) &&
      (filters.maxAmount === null || order.amount <= filters.maxAmount)
  )
}

const dollars = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    trailingZeroDisplay: 'stripIfInteger',
  }).format(amount)

/** One chip per status, then the vendor, then the amount range, as in the Kalka frames. */
export function purchaseOrderFilterChips(filters: FilterPanelValue): ActiveFilter[] {
  const chips: ActiveFilter[] = filters.statuses.map((status) => ({
    id: `status:${status}`,
    label: `Status: ${statusBadges[status as PurchaseOrderStatus].label}`,
  }))
  if (filters.vendor) chips.push({ id: 'vendor', label: `Vendor: ${filters.vendor}` })
  const { minAmount: min, maxAmount: max } = filters
  if (min !== null || max !== null) {
    const range =
      min !== null && max !== null
        ? `${dollars(min)}–${dollars(max)}`
        : min !== null
          ? `${dollars(min)} or more`
          : `up to ${dollars(max!)}`
    chips.push({ id: 'amount', label: `Amount: ${range}` })
  }
  return chips
}

/** The filters without the chip `id`. */
export function removePurchaseOrderFilter(filters: FilterPanelValue, id: string): FilterPanelValue {
  if (id === 'vendor') return { ...filters, vendor: null }
  if (id === 'amount') return { ...filters, minAmount: null, maxAmount: null }
  const status = id.replace(/^status:/, '')
  return { ...filters, statuses: filters.statuses.filter((value) => value !== status) }
}

/** The DataTable's empty message when the search and filters leave no rows. Its button clears both. */
export const purchaseOrderNoMatches = {
  title: 'No purchase orders match these filters',
  description: 'Try removing a filter or searching for something else.',
  clear: 'Clear filters',
} as const

/** The same message when there is only a search, so there are no filters to mention. */
export const purchaseOrderNoSearchMatches = {
  title: 'No purchase orders match your search',
  description: 'Check the spelling or try other words.',
  clear: 'Clear search',
} as const
