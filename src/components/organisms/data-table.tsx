"use client"

import * as React from "react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atoms/select"

// From the Kalka DataTable frames (Components page): Default, Selection, Row menu open, Empty,
// Loading, Error, Dense and Dense selection, built from the Table header, Table row, Table row
// skeleton, Bulk action bar and Table pagination components. Rows are size/control-lg (52 px),
// or size/control-sm (36 px) when dense; the header is size/control-md (44 px), or 36 px when
// dense. Rows sit on bg/surface with border/default hairlines between them; hover is bg/canvas and
// a selected row is primary/subtle. No shadows.

type PurchaseOrderStatus = "draft" | "in-review" | "approved" | "due-soon" | "overdue" | "scheduled"

type PurchaseOrder = {
  /** Stable id, used for selection and as the React key. */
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

const columns: { key: SortKey; label: string; width?: string }[] = [
  { key: "number", label: "PO number", width: "w-30" },
  { key: "vendor", label: "Vendor" },
  { key: "requester", label: "Requester", width: "w-50" },
  { key: "amount", label: "Amount", width: "w-32" },
  { key: "status", label: "Status", width: "w-34" },
  { key: "date", label: "Date", width: "w-30" },
]

const defaultFormatAmount = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)

const defaultFormatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  )

const sortValue = (row: PurchaseOrder, key: SortKey) => {
  switch (key) {
    case "requester":
      return row.requester.name
    case "status":
      return statusBadges[row.status].label
    default:
      return row[key]
  }
}

function sortRows(rows: PurchaseOrder[], sort: DataTableSort) {
  if (!sort) return rows
  const factor = sort.direction === "ascending" ? 1 : -1
  return [...rows].sort((a, b) => {
    const left = sortValue(a, sort.key)
    const right = sortValue(b, sort.key)
    const order =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true })
    return order * factor
  })
}

/** Ascending, then descending, then back to unsorted. */
function nextSort(current: DataTableSort, key: SortKey): DataTableSort {
  if (current?.key !== key) return { key, direction: "ascending" }
  if (current.direction === "ascending") return { key, direction: "descending" }
  return null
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

type DataTableProps = Omit<React.ComponentProps<"div">, "children"> & {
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

  onView?: (row: PurchaseOrder) => void
  onEdit?: (row: PurchaseOrder) => void
  onDelete?: (row: PurchaseOrder) => void
  /** Bulk actions get the selected ids. */
  onExportSelected?: (ids: string[]) => void
  onDeleteSelected?: (ids: string[]) => void

  formatAmount?: (amount: number) => string
  formatDate?: (iso: string) => string
  /** Accessible name of the table. */
  label?: string
}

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
  defaultSelectedIds = [],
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
  const pageSizeLabelId = React.useId()
  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange)
  const [selectedIds, setSelectedIds] = useControllable(selectedProp, defaultSelectedIds, onSelectedIdsChange)
  const [pageSize, setPageSize] = useControllable(pageSizeProp, defaultPageSize, onPageSizeChange)
  const [page, setPage] = useControllable(pageProp, defaultPage, onPageChange)

  const sorted = React.useMemo(() => sortRows(rows, sort), [rows, sort])
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRows = sorted.slice(currentPage * pageSize, (currentPage + 1) * pageSize)

  const selected = new Set(selectedIds)
  const selectedOnPage = pageRows.filter((row) => selected.has(row.id)).length
  const allOnPage: boolean | "indeterminate" =
    pageRows.length > 0 && selectedOnPage === pageRows.length ? true : selectedOnPage > 0 ? "indeterminate" : false

  const status = loading ? "loading" : error ? "error" : rows.length === 0 ? "empty" : "ready"
  const buttonSize = dense ? "sm" : "default"
  const cellPadding = dense ? "px-3" : "px-4"

  const toggleRow = (id: string, checked: boolean) =>
    setSelectedIds(checked ? [...selectedIds, id] : selectedIds.filter((each) => each !== id))

  const togglePage = (checked: boolean) => {
    const ids = pageRows.map((row) => row.id)
    setSelectedIds(
      checked ? [...new Set([...selectedIds, ...ids])] : selectedIds.filter((id) => !ids.includes(id))
    )
  }

  const first = sorted.length === 0 ? 0 : currentPage * pageSize + 1
  const last = Math.min((currentPage + 1) * pageSize, sorted.length)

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
          <Button variant="tertiary" size={buttonSize} onClick={() => setSelectedIds([])}>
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

      <div className="overflow-x-auto">
        <table aria-label={label} aria-busy={loading || undefined} className="w-full min-w-260 table-fixed border-collapse">
          <colgroup>
            <col className="w-13" />
            {columns.map((column) => (
              <col key={column.key} className={column.width} />
            ))}
            <col className="w-14" />
          </colgroup>
          <thead>
            <tr className={cn("border-b border-border", dense ? "h-(--mz-size-control-sm)" : "h-(--mz-size-control-md)")}>
              <th scope="col" className="p-0 text-center align-middle">
                <span className="inline-flex align-middle">
                  <Checkbox
                    aria-label="Select all on this page"
                    checked={status === "ready" ? allOnPage : false}
                    disabled={status !== "ready"}
                    onCheckedChange={(checked) => togglePage(checked === true)}
                  />
                </span>
              </th>
              {columns.map((column) => {
                const direction = sort?.key === column.key ? sort.direction : undefined
                const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ChevronsUpDown
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={direction ?? "none"}
                    className={cn("p-0 text-left align-middle", cellPadding)}
                  >
                    <button
                      type="button"
                      data-slot="data-table-sort"
                      disabled={status !== "ready"}
                      onClick={() => {
                        setSort(nextSort(sort, column.key))
                        setPage(0)
                      }}
                      className={cn(
                        "-mx-1 inline-flex items-center gap-1 rounded-sm px-1 font-semibold whitespace-nowrap transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none",
                        direction ? "text-foreground" : "text-muted-foreground enabled:hover:text-foreground"
                      )}
                    >
                      {column.label}
                      <Icon
                        aria-hidden="true"
                        className={cn("size-4", direction ? "text-primary-text" : "text-disabled-foreground")}
                      />
                    </button>
                  </th>
                )
              })}
              <th scope="col" className="p-0">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {status === "loading" &&
              Array.from({ length: pageSize }, (_, index) => (
                <SkeletonRow key={index} dense={dense} cellPadding={cellPadding} />
              ))}

            {(status === "empty" || status === "error") && (
              <tr>
                <td colSpan={columns.length + 2} className="p-0">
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
                </td>
              </tr>
            )}

            {status === "ready" &&
              pageRows.map((row) => {
                const isSelected = selected.has(row.id)
                const badge = statusBadges[row.status]
                return (
                  <tr
                    key={row.id}
                    data-state={isSelected ? "selected" : undefined}
                    className={cn(
                      "border-b border-border transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) last:border-b-0 motion-reduce:transition-none",
                      dense ? "h-(--mz-size-control-sm)" : "h-(--mz-size-control-lg)",
                      isSelected ? "bg-primary-subtle" : "hover:bg-background"
                    )}
                  >
                    <td className="p-0 text-center align-middle">
                      <span className="inline-flex align-middle">
                        <Checkbox
                          aria-label={`Select ${row.number}`}
                          checked={isSelected}
                          onCheckedChange={(checked) => toggleRow(row.id, checked === true)}
                        />
                      </span>
                    </td>
                    <td className={cn("truncate font-semibold", cellPadding)}>{row.number}</td>
                    <td className={cn("truncate", cellPadding)}>{row.vendor}</td>
                    <td className={cellPadding}>
                      <span className="flex min-w-0 items-center gap-2">
                        <Avatar size="sm">
                          {row.requester.imageUrl && <AvatarImage src={row.requester.imageUrl} alt="" />}
                          <AvatarFallback aria-hidden="true">{row.requester.initials}</AvatarFallback>
                        </Avatar>
                        <span className="truncate">{row.requester.name}</span>
                      </span>
                    </td>
                    <td className={cn("text-right tabular-nums", cellPadding)}>{formatAmount(row.amount)}</td>
                    <td className={cellPadding}>
                      <Badge variant={badge.variant}>
                        <badge.Icon aria-hidden="true" />
                        {badge.label}
                      </Badge>
                    </td>
                    <td className={cn("truncate text-muted-foreground", cellPadding)}>{formatDate(row.date)}</td>
                    <td className="p-0 text-center align-middle">
                      <RowActions row={row} onView={onView} onEdit={onEdit} onDelete={onDelete} />
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      {status === "ready" && (
        <div data-slot="data-table-pagination" className="flex items-center gap-3 border-t border-border px-4 py-2">
          <span id={pageSizeLabelId} className="text-muted-foreground">
            Rows per page
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              setPageSize(Number(value))
              setPage(0)
            }}
          >
            <SelectTrigger aria-labelledby={pageSizeLabelId} className="w-22">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="flex-1" />
          <span aria-live="polite" className="text-muted-foreground tabular-nums">
            {first}–{last} of {sorted.length}
          </span>
          <Button
            variant="secondary"
            size={buttonSize}
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size={buttonSize}
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

function RowActions({
  row,
  onView,
  onEdit,
  onDelete,
}: {
  row: PurchaseOrder
  onView?: (row: PurchaseOrder) => void
  onEdit?: (row: PurchaseOrder) => void
  onDelete?: (row: PurchaseOrder) => void
}) {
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
        <DropdownMenuItem onSelect={() => onView?.(row)}>
          <Eye aria-hidden="true" />
          View
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onEdit?.(row)}>
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onDelete?.(row)}>
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** One Kalka Table row skeleton: bg/subtle bars where the cells' content goes. */
function SkeletonRow({ dense, cellPadding }: { dense: boolean; cellPadding: string }) {
  const bar = "block h-3 rounded-sm bg-muted"
  return (
    <tr
      aria-hidden="true"
      className={cn("border-b border-border last:border-b-0", dense ? "h-(--mz-size-control-sm)" : "h-(--mz-size-control-lg)")}
    >
      <td className="p-0 align-middle">
        <span className="mx-auto block size-5 rounded-sm bg-muted" />
      </td>
      <td className={cellPadding}>
        <span className={cn(bar, "w-18")} />
      </td>
      <td className={cellPadding}>
        <span className={cn(bar, "w-38 max-w-full")} />
      </td>
      <td className={cellPadding}>
        <span className="flex items-center gap-2">
          <span className="size-avatar-sm shrink-0 rounded-full bg-muted" />
          <span className={cn(bar, "w-22")} />
        </span>
      </td>
      <td className={cellPadding}>
        <span className={cn(bar, "ml-auto w-16")} />
      </td>
      <td className={cellPadding}>
        <span className="block h-6 w-20 rounded-sm bg-muted" />
      </td>
      <td className={cellPadding}>
        <span className={cn(bar, "w-20")} />
      </td>
      <td />
    </tr>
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
    <div role={role} className="flex min-h-78 flex-col items-center justify-center gap-4 p-8 text-center">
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
export type { DataTableProps, DataTableSort, DataTableAction, PurchaseOrder, PurchaseOrderStatus, SortKey, SortDirection }
