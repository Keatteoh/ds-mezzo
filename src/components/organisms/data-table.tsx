"use client"

import * as React from "react"
import {
  flexRender,
  useTable,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown, CircleAlert, FileText, MoreHorizontal } from "lucide-react"
import { cn } from "cn"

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
import {
  createDataTableColumnHelper,
  dataTableFeatures,
  DEFAULT_LOCALE,
  type DataTableBulkAction,
  type DataTableColumn,
  type DataTableRowAction,
} from "./data-table-columns"

// From the Kalka DataTable frames (Components page): Default, Selection, Row menu open, Empty,
// Loading, Error, Dense and Dense selection. TanStack Table (v9, useTable) owns sorting, row
// selection and paging; the Table, Checkbox, DropdownMenu, Pagination and Skeleton atoms own the
// look. Columns, rows, actions and messages come from the app; sort, selection, page and page
// size each work controlled or uncontrolled.

type SortDirection = "ascending" | "descending"
/** The sorted column (its id) and direction, or null for the order the rows came in. */
type DataTableSort = { key: string; direction: SortDirection } | null

type DataTableAction = { label: string; onClick?: () => void }

/** The empty or error message: a title, one sentence and one optional button. */
type DataTableMessage = { title: string; description?: string; action?: DataTableAction }

const defaultEmpty: DataTableMessage = { title: "Nothing here yet" }
const defaultError: DataTableMessage = {
  title: "Couldn't load this table",
  description: "Check your connection, then reload the page.",
}

/** The select and actions columns are the centred 52 and 56 px ends of every row, without padding. */
const edgeCell = "px-0 text-center group-data-[density=dense]/table:px-0"
const edgeClass = (columnId: string) => (columnId === "select" || columnId === "actions" ? edgeCell : undefined)

/** Used where a column gives no skeleton of its own. */
const defaultSkeleton = <Skeleton className="h-3 w-3/5" />

/** The checkbox column before the app's columns and the row menu column after them. */
function withEdgeColumns<T extends RowData>(columns: DataTableColumn<T>[], hasRowActions: boolean) {
  const column = createDataTableColumnHelper<T>()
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
      cell: ({ row, table }) => (
        <span className="inline-flex align-middle">
          <Checkbox
            aria-label={`Select ${table.options.meta!.getRowLabel(row.original as never)}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked === true)}
          />
        </span>
      ),
      meta: { width: "w-13", skeleton: <Skeleton className="mx-auto size-5" /> },
    }),
    ...columns,
    ...(hasRowActions
      ? [
          column.display({
            id: "actions",
            header: () => <span className="sr-only">Actions</span>,
            cell: ({ row, table }) => (
              <RowActions
                row={row.original as never}
                label={table.options.meta!.getRowLabel(row.original as never)}
                actions={table.options.meta!.rowActions ?? []}
              />
            ),
            meta: { width: "w-14", skeleton: null },
          }),
        ]
      : []),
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

type DataTableProps<T extends RowData> = Omit<React.ComponentProps<"div">, "children"> & {
  /** The data columns, left to right. The checkbox and row menu columns are added around them. */
  columns: DataTableColumn<T>[]
  /** Every row. The table sorts them and shows one page at a time. */
  rows: T[]
  /** A stable, unique id per row, used for selection. */
  getRowId: (row: T) => string
  /** Names a row in "Select …" and "Actions for …". Defaults to its id. */
  getRowLabel?: (row: T) => string
  /** Accessible name of the table, such as "Purchase orders". */
  label: string
  /** The row menu, in order. Leave it out (or empty) for no menu column. */
  rowActions?: DataTableRowAction<T>[]
  /** The bulk bar's buttons, right-aligned after Clear selection. */
  bulkActions?: DataTableBulkAction<T>[]

  /** dense = Kalka Density Dense: 36 px rows, 12 px cell padding and small buttons. */
  density?: "default" | "dense"
  /** Fetching rows: the header stays and each body row is a skeleton at the real row height. */
  loading?: boolean
  /** The rows couldn't be loaded: shows the error message. */
  error?: boolean
  /** Shown when there are no rows. */
  empty?: DataTableMessage
  /** Shown when `error` is set, announced as an alert. Give it an action such as Try again. */
  errorMessage?: DataTableMessage

  sort?: DataTableSort
  /** Defaults to null: rows in the order they came in. */
  defaultSort?: DataTableSort
  onSortChange?: (sort: DataTableSort) => void

  /** Ids of the selected rows. Selection survives paging and sorting. */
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

  /** For dates and amounts in the columns, read from `table.options.meta.locale`. Defaults to en-GB. */
  locale?: string
  /** Classes for the table element. Defaults to the 1040 px minimum width of the Kalka frames. */
  tableClassName?: string
}

const noIds: string[] = []

function DataTable<T extends RowData>({
  columns,
  rows,
  getRowId,
  getRowLabel = getRowId,
  label,
  rowActions,
  bulkActions = [],
  density = "default",
  loading = false,
  error = false,
  empty = defaultEmpty,
  errorMessage = defaultError,
  sort: sortProp,
  defaultSort = null,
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
  locale = DEFAULT_LOCALE,
  tableClassName = "min-w-260",
  className,
  ...props
}: DataTableProps<T>) {
  const dense = density === "dense"
  const buttonSize = dense ? "sm" : "default"

  const [sort, setSort] = useControllable(sortProp, defaultSort, onSortChange)
  const [selectedIds, setSelectedIds] = useControllable(selectedProp, defaultSelectedIds, onSelectedIdsChange)
  const [page, setPage] = useControllable(pageProp, defaultPage, onPageChange)
  const [pageSize, setPageSize] = useControllable(pageSizeProp, defaultPageSize, onPageSizeChange)

  const hasRowActions = (rowActions?.length ?? 0) > 0
  const allColumns = React.useMemo(() => withEdgeColumns(columns, hasRowActions), [columns, hasRowActions])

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
    features: dataTableFeatures,
    columns: allColumns,
    data: rows,
    getRowId: (row) => getRowId(row),
    meta: {
      locale,
      rowActions: rowActions as DataTableRowAction<never>[] | undefined,
      getRowLabel: getRowLabel as (row: never) => string,
    },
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
              key: next.id,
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
          {bulkActions.map(({ label: actionLabel, icon: Icon, onSelect, destructive }) => (
            <Button
              key={actionLabel}
              variant={destructive ? "destructive" : "secondary"}
              size={buttonSize}
              onClick={() => {
                const selected = new Set(selectedIds)
                onSelect(
                  selectedIds,
                  rows.filter((row) => selected.has(getRowId(row)))
                )
              }}
            >
              {Icon && <Icon aria-hidden="true" />}
              {actionLabel}
            </Button>
          ))}
        </div>
      )}

      <Table density={density} aria-label={label} aria-busy={loading || undefined} className={cn("table-fixed", tableClassName)}>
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
                    {leaf.columnDef.meta?.skeleton === undefined ? defaultSkeleton : leaf.columnDef.meta.skeleton}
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
                    message={empty}
                    variant="default"
                    buttonSize={buttonSize}
                  />
                ) : (
                  <Message
                    role="alert"
                    icon={<CircleAlert aria-hidden="true" className="size-8 text-destructive-text" />}
                    message={errorMessage}
                    variant="secondary"
                    buttonSize={buttonSize}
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

function RowActions<T>({ row, label, actions }: { row: T; label: string; actions: DataTableRowAction<T>[] }) {
  return (
    // Not modal: the rest of the table stays readable and clickable while the menu is open.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          data-slot="data-table-row-actions"
          variant="tertiary"
          size="icon-sm"
          aria-label={`Actions for ${label}`}
          // Pressed while the menu is open: an inset border/field outline, in tables only.
          className="align-middle aria-expanded:text-primary-pressed aria-expanded:inset-ring aria-expanded:inset-ring-field"
        >
          <MoreHorizontal aria-hidden="true" className="size-(--mz-size-icon)" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.map(({ label: actionLabel, icon: Icon, onSelect, destructive }, index) => (
          <React.Fragment key={actionLabel}>
            {/* A separator sets the destructive actions apart from the rest. */}
            {destructive && index > 0 && !actions[index - 1].destructive && <DropdownMenuSeparator />}
            <DropdownMenuItem variant={destructive ? "destructive" : "default"} onSelect={() => onSelect(row)}>
              {Icon && <Icon aria-hidden="true" />}
              {actionLabel}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The empty and error body: a 32 px icon, a title, one sentence and one button. */
function Message({
  icon,
  message,
  variant,
  buttonSize,
  role,
}: {
  icon: React.ReactNode
  message: DataTableMessage
  variant: "default" | "secondary"
  buttonSize: "default" | "sm"
  role?: "alert"
}) {
  return (
    <div
      role={role}
      className="flex min-h-78 flex-col items-center justify-center gap-4 p-8 text-center whitespace-normal"
    >
      {icon}
      <div className="flex flex-col items-center gap-1">
        <p className="text-base leading-6 font-semibold text-foreground">{message.title}</p>
        {message.description && <p className="text-muted-foreground">{message.description}</p>}
      </div>
      {message.action && (
        <Button variant={variant} size={buttonSize} onClick={message.action.onClick}>
          {message.action.label}
        </Button>
      )}
    </div>
  )
}

export { DataTable }
export type { DataTableAction, DataTableMessage, DataTableProps, DataTableSort, SortDirection }
export type { DataTableBulkAction, DataTableColumn, DataTableRowAction } from "./data-table-columns"
