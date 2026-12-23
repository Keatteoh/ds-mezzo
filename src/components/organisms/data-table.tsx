"use client"

import * as React from "react"
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronsUpDown,
  CircleAlert,
  CircleDashed,
  Clock,
  Eye,
  FileText,
  MoreHorizontal,
  Pencil,
  Trash2,
  TriangleAlert,
} from "lucide-react"
import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/avatar"
import { Badge } from "@/components/atoms/badge"
import { Button } from "@/components/atoms/button"
import { Checkbox } from "@/components/atoms/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/atoms/dropdown-menu"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
  PaginationRange,
} from "@/components/atoms/pagination"
import { Skeleton } from "@/components/atoms/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/atoms/table"

// From the Kalka DataTable frames (Components page): Default, Selection, Row menu open, Empty,
// Loading, Error, Dense and Dense selection. TanStack Table (v9, useTable) owns sorting, row
// selection and paging; the Table, Checkbox, DropdownMenu, Pagination and Skeleton atoms own the
// look. Sort, selection, page and page size each work controlled or uncontrolled.

type PurchaseOrderStatus = "draft" | "in-review" | "approved" | "due-soon" | "overdue" | "scheduled"

type PurchaseOrder = {
  /** Stable id, used for selection and as the row id. */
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

type SortKey = "number" | "vendor" | "requester" | "amount" | "status" | "date"
type SortDirection = "ascending" | "descending"
/** The sorted column and its direction, or null for the order the rows came in. */
type DataTableSort = { key: SortKey; direction: SortDirection } | null

type DataTableAction = { label: string; onClick?: () => void }

type RowCallbacks = {
  onView?: (row: PurchaseOrder) => void
  onEdit?: (row: PurchaseOrder) => void
  onDelete?: (row: PurchaseOrder) => void
}

const statusBadges: Record<
  PurchaseOrderStatus,
  {
    label: string
    variant: React.ComponentProps<typeof Badge>["variant"]
    Icon: typeof Clock
  }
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
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`))

/** Per column: its Kalka width, the body cell's classes, and what its skeleton row shows. */
type ColumnMeta = {
  width?: string
  cellClassName?: string
  skeleton?: React.ReactNode
}

const features = tableFeatures({
  columnMeta: metaHelper<ColumnMeta>(),
  // The row menu's callbacks travel in table meta, so new callbacks don't rebuild the columns.
  tableMeta: metaHelper<RowCallbacks>(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    basic: sortFn_basic,
  },
  rowSelectionFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})
const column = createColumnHelper<typeof features, PurchaseOrder>()

/** The select and actions columns are the centred 52 and 56 px ends of every row, without padding. */
const edgeCell = "px-0 text-center group-data-[density=dense]/table:px-0"
const edgeClass = (columnId: string) => (columnId === "select" || columnId === "actions" ? edgeCell : undefined)

function purchaseOrderColumns(formatAmount: (amount: number) => string, formatDate: (iso: string) => string) {
  return column.columns([
    column.display({
      id: "select",
      header: ({ table }) => (
        <span className="inline-flex align-middle">
          <Checkbox
            aria-label="Select all on this page"
            checked={
              table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false
            }
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
          />
        </span>
      ),
      cell: ({ row }) => (
        <span className="inline-flex align-middle">
          <Checkbox
            aria-label={`Select ${row.original.number}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked === true)}
          />
        </span>
      ),
      meta: {
        width: "w-13",
        skeleton: <Skeleton className="mx-auto size-5" />,
      },
    }),
    column.accessor("number", {
      header: "PO number",
      sortFn: "alphanumeric",
      meta: {
        width: "w-30",
        cellClassName: "truncate font-semibold",
        skeleton: <Skeleton className="h-3 w-18" />,
      },
    }),
    column.accessor("vendor", {
      header: "Vendor",
      sortFn: "text",
      meta: {
        cellClassName: "truncate",
        skeleton: <Skeleton className="h-3 w-38 max-w-full" />,
      },
    }),
    column.accessor((row) => row.requester.name, {
      id: "requester",
      header: "Requester",
      sortFn: "text",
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
      sortFn: "basic",
      cell: (info) => formatAmount(info.getValue()),
      meta: {
        width: "w-32",
        cellClassName: "text-right tabular-nums",
        skeleton: <Skeleton className="ml-auto h-3 w-16" />,
      },
    }),
    column.accessor((row) => statusBadges[row.status].label, {
      id: "status",
      header: "Status",
      sortFn: "text",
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
      // ISO dates sort correctly as text.
      sortFn: "alphanumeric",
      cell: (info) => formatDate(info.getValue()),
      meta: {
        width: "w-30",
        cellClassName: "truncate text-muted-foreground",
        skeleton: <Skeleton className="h-3 w-20" />,
      },
    }),
    column.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row, table }) => <RowActions row={row.original} callbacks={table.options.meta} />,
      meta: { width: "w-14" },
    }),
  ])
}

/** State that follows a prop when the app passes one, and keeps its own otherwise. */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : own
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )
  return [current, set] as const
}

const resolve = <T,>(updater: Updater<T>, current: T) =>
  typeof updater === "function" ? (updater as (old: T) => T)(current) : updater

type DataTableProps = Omit<React.ComponentProps<"div">, "children"> &
  RowCallbacks & {
    /** Every order. The table sorts them and shows one page at a time. */
    rows: PurchaseOrder[]
    /** dense = Kalka Density Dense: 36 px rows, 12 px cell padding and small buttons. */
    density?: "default" | "dense"
    /** Fetching rows: the header stays and each body row is a skeleton at the real row height. */
    loading?: boolean
    /** The rows couldn't be loaded. Shows the error message with a Try again button. */
    error?: boolean
    onRetry?: () => void
    /** The empty state's button, such as "New purchase order". Leave it out to show none. */
    emptyAction?: DataTableAction

    sort?: DataTableSort
    /** Defaults to Date, newest first. */
    defaultSort?: DataTableSort
    onSortChange?: (sort: DataTableSort) => void

    /** Ids of the selected orders. Selection survives paging and sorting. */
    selectedIds?: string[]
    defaultSelectedIds?: string[]
    onSelectedIdsChange?: (ids: string[]) => void

    /** Zero-based page index. */
    page?: number
    defaultPage?: number
    onPageChange?: (page: number) => void
    /** Rows per page. Defaults to 10, the rule for every table. */
    pageSize?: number
    defaultPageSize?: number
    onPageSizeChange?: (pageSize: number) => void
    pageSizeOptions?: number[]

    /** Bulk actions get the selected ids. */
    onExportSelected?: (ids: string[]) => void
    onDeleteSelected?: (ids: string[]) => void

    formatAmount?: (amount: number) => string
    formatDate?: (iso: string) => string
    /** Accessible name of the table. */
    label?: string
  }

const noIds: string[] = []

function DataTable({
  rows,
  density = "default",
  loading = false,
  error = false,
  onRetry,
  emptyAction,
  sort: sortProp,
  defaultSort = { key: "date", direction: "descending" },
  onSortChange,
  selectedIds: selectedProp,
  defaultSelectedIds = noIds,
  onSelectedIdsChange,
  page: pageProp,
  defaultPage = 0,
  onPageChange,
  pageSize: pageSizeProp,
  defaultPageSize = 10,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
  onView,
  onEdit,
  onDelete,
  onExportSelected,
  onDeleteSelected,
  formatAmount = defaultFormatAmount,
  formatDate = defaultFormatDate,
  label = "Purchase orders",
  className,
  ...props
}: DataTableProps) {
  const dense = density === "dense"
  const buttonSize = dense ? "sm" : "default"

  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange)
  const [selectedIds, setSelectedIds] = useControllable(selectedProp, defaultSelectedIds, onSelectedIdsChange)
  const [page, setPage] = useControllable(pageProp, defaultPage, onPageChange)
  const [pageSize, setPageSize] = useControllable(pageSizeProp, defaultPageSize, onPageSizeChange)

  const columns = React.useMemo(() => purchaseOrderColumns(formatAmount, formatDate), [formatAmount, formatDate])

  // The app-facing state, in TanStack's shapes.
  const sorting: SortingState = React.useMemo(
    () => (sort ? [{ id: sort.key, desc: sort.direction === "descending" }] : []),
    [sort]
  )
  const rowSelection: RowSelectionState = React.useMemo(
    () => Object.fromEntries(selectedIds.map((id) => [id, true as const])),
    [selectedIds]
  )
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const pagination: PaginationState = {
    pageIndex: Math.min(page, pageCount - 1),
    pageSize,
  }

  const table = useTable({
    features,
    columns,
    data: rows,
    getRowId: (row) => row.id,
    meta: { onView, onEdit, onDelete },
    state: { sorting, rowSelection, pagination },
    // Ascending, then descending, then unsorted; one column at a time.
    sortDescFirst: false,
    enableSortingRemoval: true,
    enableMultiSort: false,
    autoResetPageIndex: false,
    onSortingChange: (updater) => {
      const [next] = resolve(updater, sorting)
      setSort(
        next
          ? {
              key: next.id as SortKey,
              direction: next.desc ? "descending" : "ascending",
            }
          : null
      )
      // A new order starts on the first page.
      if (pagination.pageIndex !== 0) setPage(0)
    },
    onRowSelectionChange: (updater) => setSelectedIds(Object.keys(resolve(updater, rowSelection))),
    onPaginationChange: (updater) => {
      const next = resolve(updater, pagination)
      if (next.pageSize !== pagination.pageSize) {
        setPageSize(next.pageSize)
        // A new page size starts on the first page.
        if (pagination.pageIndex !== 0) setPage(0)
      } else if (next.pageIndex !== pagination.pageIndex) {
        setPage(next.pageIndex)
      }
    },
  })

  const status = loading ? "loading" : error ? "error" : rows.length === 0 ? "empty" : "ready"
  const leafColumns = table.getAllLeafColumns()
  const pageRows = table.getRowModel().rows
  const first = pagination.pageIndex * pageSize + 1

  return (
    <div
      data-slot="data-table"
      data-density={density}
      className={cn("overflow-hidden rounded-md bg-card text-sm leading-5 text-foreground", className)}
      {...props}
    >
      {status === "ready" && selectedIds.length > 0 && (
        <div
          data-slot="data-table-bulk-bar"
          className="flex items-center gap-3 border-b border-border bg-primary-subtle px-4 py-2"
        >
          <span role="status" className="font-semibold">
            {selectedIds.length} selected
          </span>
          <Button variant="tertiary" size={buttonSize} onClick={() => table.resetRowSelection(true)}>
            Clear selection
          </Button>
          <span className="flex-1" />
          <Button variant="secondary" size={buttonSize} onClick={() => onExportSelected?.(selectedIds)}>
            Export
          </Button>
          <Button variant="destructive" size={buttonSize} onClick={() => onDeleteSelected?.(selectedIds)}>
            Delete
          </Button>
        </div>
      )}

      <Table density={density} aria-label={label} aria-busy={loading || undefined} className="min-w-260 table-fixed">
        <colgroup>
          {leafColumns.map((leaf) => (
            <col key={leaf.id} className={leaf.columnDef.meta?.width} />
          ))}
        </colgroup>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                if (!header.column.getCanSort()) {
                  return (
                    <TableHead key={header.id} scope="col" className={edgeClass(header.column.id)}>
                      {/* While loading or empty the select-all box shows, disabled. */}
                      {header.column.id === "select" && status !== "ready" ? (
                        <span className="inline-flex align-middle">
                          <Checkbox aria-label="Select all on this page" disabled />
                        </span>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  )
                }
                const sorted = header.column.getIsSorted()
                const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown
                return (
                  <TableHead
                    key={header.id}
                    scope="col"
                    aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"}
                  >
                    <button
                      type="button"
                      data-slot="data-table-sort"
                      disabled={status !== "ready"}
                      onClick={header.column.getToggleSortingHandler()}
                      className={cn(
                        "-mx-1 inline-flex items-center gap-1 rounded-sm px-1 font-semibold whitespace-nowrap transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none",
                        sorted ? "text-foreground" : "text-muted-foreground enabled:hover:text-foreground"
                      )}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <Icon
                        aria-hidden="true"
                        className={cn("size-4", sorted ? "text-primary-text" : "text-disabled-foreground")}
                      />
                    </button>
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {status === "loading" &&
            Array.from({ length: pageSize }, (_, index) => (
              <TableRow key={index} aria-hidden="true" className="hover:bg-transparent">
                {leafColumns.map((leaf) => (
                  <TableCell key={leaf.id} className={edgeClass(leaf.id)}>
                    {leaf.columnDef.meta?.skeleton}
                  </TableCell>
                ))}
              </TableRow>
            ))}

          {(status === "empty" || status === "error") && (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={leafColumns.length}
                className="h-auto p-0 group-data-[density=dense]/table:h-auto group-data-[density=dense]/table:p-0"
              >
                {status === "empty" ? (
                  <Message
                    icon={<FileText aria-hidden="true" className="size-8 text-muted-foreground" />}
                    title="No purchase orders yet"
                    description="Purchase orders you create or are asked to approve show up here."
                    action={
                      emptyAction && (
                        <Button size={buttonSize} onClick={emptyAction.onClick}>
                          {emptyAction.label}
                        </Button>
                      )
                    }
                  />
                ) : (
                  <Message
                    role="alert"
                    icon={<CircleAlert aria-hidden="true" className="size-8 text-destructive-text" />}
                    title="Couldn't load purchase orders"
                    description="Check your connection, then try again."
                    action={
                      <Button variant="secondary" size={buttonSize} onClick={onRetry}>
                        Try again
                      </Button>
                    }
                  />
                )}
              </TableCell>
            </TableRow>
          )}

          {status === "ready" &&
            pageRows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                {row.getAllCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(edgeClass(cell.column.id), cell.column.columnDef.meta?.cellClassName)}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>

      {status === "ready" && (
        <Pagination className="border-t border-border">
          <PaginationPageSize value={pageSize} options={pageSizeOptions} onValueChange={table.setPageSize} />
          <PaginationContent>
            <PaginationItem>
              <PaginationRange from={first} to={first + pageRows.length - 1} total={table.getRowCount()} />
            </PaginationItem>
            <PaginationItem>
              <PaginationPrevious
                size={buttonSize}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext size={buttonSize} disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}

function RowActions({ row, callbacks }: { row: PurchaseOrder; callbacks?: RowCallbacks }) {
  return (
    // Not modal: the rest of the table stays readable and clickable while the menu is open.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          data-slot="data-table-row-actions"
          variant="tertiary"
          size="icon-sm"
          aria-label={`Actions for ${row.number}`}
          // Pressed while the menu is open: an inset border/field outline, in tables only.
          className="align-middle aria-expanded:text-primary-pressed aria-expanded:inset-ring aria-expanded:inset-ring-field"
        >
          <MoreHorizontal aria-hidden="true" className="size-(--mz-size-icon)" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => callbacks?.onView?.(row)}>
          <Eye aria-hidden="true" />
          View
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => callbacks?.onEdit?.(row)}>
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => callbacks?.onDelete?.(row)}>
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
export type {
  DataTableProps,
  DataTableAction,
  DataTableSort,
  PurchaseOrder,
  PurchaseOrderStatus,
  SortDirection,
  SortKey,
}
