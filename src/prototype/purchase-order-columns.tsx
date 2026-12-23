import type { ComponentProps } from 'react'
import { Calendar, Check, CircleAlert, CircleDashed, Clock, Eye, Pencil, Trash2, TriangleAlert } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/atoms/avatar'
import { Badge } from '@/components/atoms/badge'
import { Skeleton } from '@/components/atoms/skeleton'
import type { DataTableMessage, DataTableSort } from '@/components/organisms/data-table'
import {
  createDataTableColumnHelper,
  formatAmount,
  formatDate,
  type DataTableBulkAction,
  type DataTableRowAction,
} from '@/components/organisms/data-table-columns'

/**
 * The purchase order table from the Kalka DataTable frames, defined with the DataTable API:
 * its columns, status badges, actions and copy. Stories and the docs use it as the example.
 */

export type PurchaseOrderStatus = 'draft' | 'in-review' | 'approved' | 'due-soon' | 'overdue' | 'scheduled'

export type PurchaseOrder = {
  /** Stable id, used for selection and as the row id. */
  id: string
  /** The order number, such as PO-20417. */
  number: string
  vendor: string
  requester: { name: string; initials: string; imageUrl?: string }
  /** In US dollars. */
  amount: number
  status: PurchaseOrderStatus
  /** ISO date, such as 2026-12-18. */
  date: string
}

export const statusBadges: Record<
  PurchaseOrderStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant']; Icon: typeof Clock }
> = {
  draft: { label: 'Draft', variant: 'neutral', Icon: CircleDashed },
  'in-review': { label: 'In review', variant: 'primary', Icon: Clock },
  approved: { label: 'Approved', variant: 'success', Icon: Check },
  'due-soon': { label: 'Due soon', variant: 'warning', Icon: TriangleAlert },
  overdue: { label: 'Overdue', variant: 'danger', Icon: CircleAlert },
  scheduled: { label: 'Scheduled', variant: 'info', Icon: Calendar },
}

const column = createDataTableColumnHelper<PurchaseOrder>()

/** PO number, Vendor, Requester, Amount, Status and Date, at their Kalka widths. */
export const purchaseOrderColumns = column.columns([
  column.accessor('number', {
    header: 'PO number',
    sortFn: 'alphanumeric',
    meta: { width: 'w-30', cellClassName: 'truncate font-semibold', skeleton: <Skeleton className="h-3 w-18" /> },
  }),
  column.accessor('vendor', {
    header: 'Vendor',
    sortFn: 'text',
    meta: { cellClassName: 'truncate', skeleton: <Skeleton className="h-3 w-38 max-w-full" /> },
  }),
  column.accessor((row) => row.requester.name, {
    id: 'requester',
    header: 'Requester',
    sortFn: 'text',
    cell: ({ row }) => (
      <span className="flex min-w-0 items-center gap-2">
        <Avatar size="sm">
          {row.original.requester.imageUrl && <AvatarImage src={row.original.requester.imageUrl} alt="" />}
          <AvatarFallback aria-hidden="true">{row.original.requester.initials}</AvatarFallback>
        </Avatar>
        <span className="truncate">{row.original.requester.name}</span>
      </span>
    ),
    meta: {
      width: 'w-50',
      skeleton: (
        <span className="flex items-center gap-2">
          <Skeleton className="size-avatar-sm rounded-full" />
          <Skeleton className="h-3 w-22" />
        </span>
      ),
    },
  }),
  column.accessor('amount', {
    // Left-aligned like every header; the amounts are right-aligned so the digits line up.
    header: 'Amount',
    sortFn: 'basic',
    cell: (info) => formatAmount(info.getValue(), info.table.options.meta?.locale),
    meta: { width: 'w-32', cellClassName: 'text-right tabular-nums', skeleton: <Skeleton className="ml-auto h-3 w-16" /> },
  }),
  column.accessor((row) => statusBadges[row.status].label, {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    cell: ({ row }) => {
      const badge = statusBadges[row.original.status]
      return (
        <Badge variant={badge.variant}>
          <badge.Icon aria-hidden="true" />
          {badge.label}
        </Badge>
      )
    },
    meta: { width: 'w-34', skeleton: <Skeleton className="h-6 w-20" /> },
  }),
  column.accessor('date', {
    header: 'Date',
    // ISO dates sort correctly as text.
    sortFn: 'alphanumeric',
    cell: (info) => formatDate(info.getValue(), info.table.options.meta?.locale),
    meta: { width: 'w-30', cellClassName: 'truncate text-muted-foreground', skeleton: <Skeleton className="h-3 w-20" /> },
  }),
])

/** Newest first, as the Kalka frames open. */
export const purchaseOrderDefaultSort: DataTableSort = { key: 'date', direction: 'descending' }

export const purchaseOrderCopy = {
  label: 'Purchase orders',
  empty: {
    title: 'No purchase orders yet',
    description: 'Purchase orders you create or are asked to approve show up here.',
  },
  error: {
    title: "Couldn't load purchase orders",
    description: 'Check your connection, then try again.',
  },
  newOrder: 'New purchase order',
  retry: 'Try again',
} as const satisfies Record<string, string | DataTableMessage>

type RowHandlers = {
  onView: (order: PurchaseOrder) => void
  onEdit: (order: PurchaseOrder) => void
  onDelete: (order: PurchaseOrder) => void
}

/** View, Edit, then Delete after a separator, as in the Kalka Row actions menu. */
export const purchaseOrderRowActions = ({ onView, onEdit, onDelete }: RowHandlers): DataTableRowAction<PurchaseOrder>[] => [
  { label: 'View', icon: Eye, onSelect: onView },
  { label: 'Edit', icon: Pencil, onSelect: onEdit },
  { label: 'Delete', icon: Trash2, onSelect: onDelete, destructive: true },
]

type BulkHandlers = {
  onExport: (ids: string[], orders: PurchaseOrder[]) => void
  onDelete: (ids: string[], orders: PurchaseOrder[]) => void
}

/** Export, then Delete, as in the Kalka Bulk action bar. */
export const purchaseOrderBulkActions = ({ onExport, onDelete }: BulkHandlers): DataTableBulkAction<PurchaseOrder>[] => [
  { label: 'Export', onSelect: onExport },
  { label: 'Delete', onSelect: onDelete, destructive: true },
]
