import { approvalStatuses } from './statuses'

/** Sample menu content for DropdownMenu stories, from the purchase orders domain. */

/** Actions on one purchase order, as in the DataTable row menu. */
export const rowActions = { view: 'View', edit: 'Edit', duplicate: 'Duplicate', delete: 'Delete' } as const

/** Single select: how to order purchase orders. */
export const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amount-high', label: 'Amount, high to low' },
  { value: 'amount-low', label: 'Amount, low to high' },
] as const

/** Multi select: which statuses to show. */
export const statusFilters = Object.values(approvalStatuses)
