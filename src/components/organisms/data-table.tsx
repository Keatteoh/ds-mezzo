"use client"

import * as React from "react"
import { createColumnHelper, flexRender, metaHelper, tableFeatures, useTable } from "@tanstack/react-table"
import { Calendar, Check, CircleAlert, CircleDashed, Clock, FileText, TriangleAlert } from "lucide-react"
import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/avatar"
import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { Skeleton } from "@/components/atoms/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/atoms/table"

// From the Kalka DataTable frames (Components page), built on TanStack Table. This step has the
// structure and the empty, loading and error states; sorting, selection, pagination, the row
// actions menu and the dense variant come next.

type PurchaseOrderStatus = "draft" | "in-review" | "approved" | "due-soon" | "overdue" | "scheduled"

type PurchaseOrder = {
  /** Stable id, used as the row id. */
  id: string
  /** The order number, such as PO-20417. */
  number: string
  vendor: string
  requester: { name: string; initials: string; imageUrl?: string }
  /** In the currency `formatAmount` uses (US dollars by default). */
  amount: number
  status: PurchaseOrderStatus
  /** ISO date, such as 2026-12-18. */
  date: string
}

type DataTableAction = { label: string; onClick?: () => void }

const statusBadges: Record<
  PurchaseOrderStatus,
  { label: string; variant: React.ComponentProps<typeof Badge>["variant"]; Icon: typeof Clock }
> = {
  draft: { label: "Draft", variant: "neutral", Icon: CircleDashed },
  "in-review": { label: "In review", variant: "primary", Icon: Clock },
  approved: { label: "Approved", variant: "success", Icon: Check },
  "due-soon": { label: "Due soon", variant: "warning", Icon: TriangleAlert },
  overdue: { label: "Overdue", variant: "danger", Icon: CircleAlert },
  scheduled: { label: "Scheduled", variant: "info", Icon: Calendar },
}

const defaultFormatAmount = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)

const defaultFormatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  )

/** Per column: its Kalka width, the body cell's classes, and the bar its skeleton row shows. */
type ColumnMeta = { width?: string; cellClassName?: string; skeleton: React.ReactNode }

const features = tableFeatures({ columnMeta: metaHelper<ColumnMeta>() })
const column = createColumnHelper<typeof features, PurchaseOrder>()

function purchaseOrderColumns(formatAmount: (amount: number) => string, formatDate: (iso: string) => string) {
  return column.columns([
    column.accessor("number", {
      header: "PO number",
      meta: { width: "w-30", cellClassName: "font-semibold", skeleton: <Skeleton className="h-3 w-18" /> },
    }),
    column.accessor("vendor", {
      header: "Vendor",
      meta: { cellClassName: "truncate", skeleton: <Skeleton className="h-3 w-38 max-w-full" /> },
    }),
    column.accessor((row) => row.requester.name, {
      id: "requester",
      header: "Requester",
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
        width: "w-50",
        skeleton: (
          <span className="flex items-center gap-2">
            <Skeleton className="size-avatar-sm rounded-full" />
            <Skeleton className="h-3 w-22" />
          </span>
        ),
      },
    }),
    column.accessor("amount", {
      // Left-aligned like every header; the amounts are right-aligned so the digits line up.
      header: "Amount",
      cell: (info) => formatAmount(info.getValue()),
      meta: { width: "w-32", cellClassName: "text-right tabular-nums", skeleton: <Skeleton className="ml-auto h-3 w-16" /> },
    }),
    column.accessor((row) => statusBadges[row.status].label, {
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const badge = statusBadges[row.original.status]
        return (
          <Badge variant={badge.variant}>
            <badge.Icon aria-hidden="true" />
            {badge.label}
          </Badge>
        )
      },
      meta: { width: "w-34", skeleton: <Skeleton className="h-6 w-20" /> },
    }),
    column.accessor("date", {
      header: "Date",
      cell: (info) => formatDate(info.getValue()),
      meta: { width: "w-30", cellClassName: "text-muted-foreground", skeleton: <Skeleton className="h-3 w-20" /> },
    }),
  ])
}

type DataTableProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The orders to show. */
  rows: PurchaseOrder[]
  /** Fetching rows: the header stays and each body row is a skeleton at the real row height. */
  loading?: boolean
  /** How many skeleton rows to show while loading. */
  loadingRows?: number
  /** The rows couldn't be loaded. Shows the error message with a Try again button. */
  error?: boolean
  onRetry?: () => void
  /** The empty state's button, such as "New purchase order". Leave it out to show none. */
  emptyAction?: DataTableAction
  formatAmount?: (amount: number) => string
  formatDate?: (iso: string) => string
  /** Accessible name of the table. */
  label?: string
}

function DataTable({
  rows,
  loading = false,
  loadingRows = 10,
  error = false,
  onRetry,
  emptyAction,
  formatAmount = defaultFormatAmount,
  formatDate = defaultFormatDate,
  label = "Purchase orders",
  className,
  ...props
}: DataTableProps) {
  const columns = React.useMemo(() => purchaseOrderColumns(formatAmount, formatDate), [formatAmount, formatDate])
  const table = useTable({ features, columns, data: rows, getRowId: (row) => row.id })

  const status = loading ? "loading" : error ? "error" : rows.length === 0 ? "empty" : "ready"
  const leafColumns = table.getAllLeafColumns()

  return (
    <div
      data-slot="data-table"
      className={cn("overflow-hidden rounded-md bg-card", className)}
      {...props}
    >
      <Table aria-label={label} aria-busy={loading || undefined} className="min-w-260 table-fixed">
        <colgroup>
          {leafColumns.map((leaf) => (
            <col key={leaf.id} className={leaf.columnDef.meta?.width} />
          ))}
        </colgroup>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead key={header.id} scope="col">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {status === "loading" &&
            Array.from({ length: loadingRows }, (_, index) => (
              <TableRow key={index} aria-hidden="true" className="hover:bg-transparent">
                {leafColumns.map((leaf) => (
                  <TableCell key={leaf.id}>{leaf.columnDef.meta?.skeleton}</TableCell>
                ))}
              </TableRow>
            ))}

          {(status === "empty" || status === "error") && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={leafColumns.length} className="h-auto p-0">
                {status === "empty" ? (
                  <Message
                    icon={<FileText aria-hidden="true" className="size-8 text-muted-foreground" />}
                    title="No purchase orders yet"
                    description="Purchase orders you create or are asked to approve show up here."
                    action={emptyAction && <Button onClick={emptyAction.onClick}>{emptyAction.label}</Button>}
                  />
                ) : (
                  <Message
                    role="alert"
                    icon={<CircleAlert aria-hidden="true" className="size-8 text-destructive-text" />}
                    title="Couldn't load purchase orders"
                    description="Check your connection, then try again."
                    action={
                      <Button variant="secondary" onClick={onRetry}>
                        Try again
                      </Button>
                    }
                  />
                )}
              </TableCell>
            </TableRow>
          )}

          {status === "ready" &&
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cell.column.columnDef.meta?.cellClassName}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  )
}

/** The empty and error body: a 32 px icon, a title, one sentence and one button. */
function Message({
  icon,
  title,
  description,
  action,
  role,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
  role?: "alert"
}) {
  return (
    <div
      role={role}
      className="flex min-h-78 flex-col items-center justify-center gap-4 p-8 text-center whitespace-normal"
    >
      {icon}
      <div className="flex flex-col items-center gap-1">
        <p className="text-base leading-6 font-semibold text-foreground">{title}</p>
        <p className="text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}

export { DataTable }
export type { DataTableProps, DataTableAction, PurchaseOrder, PurchaseOrderStatus }
