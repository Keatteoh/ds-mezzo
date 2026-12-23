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

/**
 * The checkbox column (index 0) and the first data column (index 1) stay put while the rest scrolls
 * sideways. Body cells take their row's fill so hover and selection still show; the first data
 * column casts the shadow/sticky-edge shadow, only while the table is scrolled.
 */
function stickyClass(index: number, header: boolean) {
  if (index > 1) return undefined
  return cn(
    "sticky z-10",
    header ? "bg-card" : "bg-inherit",
    index === 0
      ? "left-0"
      : "left-13 after:pointer-events-none after:absolute after:inset-y-0 after:left-full after:w-2 after:bg-linear-to-r after:from-(--mz-shadow-sticky-edge) after:to-transparent after:opacity-0 after:transition-opacity after:duration-(--mz-duration-fast) after:ease-(--mz-easing-standard) group-data-[scrolled=true]/data-table:after:opacity-100 motion-reduce:after:transition-none"
  )
}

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

  // Whether the table is scrolled sideways (for the sticky edge shadow), whether it can scroll
  // (then the scroll box takes keyboard focus) and how wide the visible part is (to centre the
  // empty and error messages in it).
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [scroll, setScroll] = React.useState({ scrolled: false, scrollable: false, width: 0 })
  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () =>
      setScroll((previous) => {
        const next = {
          scrolled: container.scrollLeft > 0,
          scrollable: container.scrollWidth > container.clientWidth + 1,
          width: container.clientWidth,
        }
        return previous.scrolled === next.scrolled &&
          previous.scrollable === next.scrollable &&
          previous.width === next.width
          ? previous
          : next
      })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    if (container.firstElementChild) observer.observe(container.firstElementChild)
    container.addEventListener("scroll", update, { passive: true })
    return () => {
      observer.disconnect()
      container.removeEventListener("scroll", update)
    }
  }, [])

  const runBulkAction = (action: DataTableBulkAction<T>) => {
    const selected = new Set(selectedIds)
    action.onSelect(
      selectedIds,
      rows.filter((row) => selected.has(getRowId(row)))
    )
  }

  return (
    <div
      data-slot="data-table"
      data-density={density}
      data-scrolled={scroll.scrolled}
      className={cn(
        "group/data-table @container/data-table overflow-hidden rounded-md bg-card text-sm leading-5 text-foreground",
        className
      )}
      {...props}
      style={
        { "--data-table-visible-width": scroll.width ? `${scroll.width}px` : "100%", ...props.style } as React.CSSProperties
      }
    >
      {status === "ready" && selectedIds.length > 0 && (
        <BulkBar
          count={selectedIds.length}
          onClear={() => table.resetRowSelection(true)}
          actions={bulkActions}
          onAction={runBulkAction}
          dense={dense}
        />
      )}

      <Table
        density={density}
        aria-label={label}
        aria-busy={loading || undefined}
        className={cn("table-fixed", tableClassName)}
        containerProps={{
          ref: containerRef,
          // A box that scrolls sideways must be reachable from the keyboard to scroll it.
          ...(scroll.scrollable && { tabIndex: 0, role: "region", "aria-label": `${label}, scrolls sideways` }),
          className:
            "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
        }}
      >
        <colgroup>
          {leafColumns.map((leaf) => (
            <col key={leaf.id} className={leaf.columnDef.meta?.width} />
          ))}
        </colgroup>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header, index) => {
                if (!header.column.getCanSort()) {
                  return (
                    <TableHead
                      key={header.id}
                      scope="col"
                      className={cn(edgeClass(header.column.id), stickyClass(index, true))}
                    >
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
                    className={stickyClass(index, true)}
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
              <TableRow key={index} aria-hidden="true" className="bg-card hover:bg-card">
                {leafColumns.map((leaf, column) => (
                  <TableCell key={leaf.id} className={cn(edgeClass(leaf.id), stickyClass(column, false))}>
                    {leaf.columnDef.meta?.skeleton === undefined ? defaultSkeleton : leaf.columnDef.meta.skeleton}
                  </TableCell>
                ))}
              </TableRow>
            ))}

          {(status === "empty" || status === "error") && (
            <TableRow className="bg-card hover:bg-card">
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
              // bg-card so the sticky cells, which take the row's fill, are never see-through.
              <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined} className="bg-card">
                {row.getAllCells().map((cell, column) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      edgeClass(cell.column.id),
                      stickyClass(column, false),
                      cell.column.columnDef.meta?.cellClassName
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>

      {status === "ready" && (
        // Narrow (under 576 px): Rows per page on one line, the range with Previous and Next on the next.
        <Pagination className="flex-col items-stretch gap-2 border-t border-border @xl/data-table:flex-row @xl/data-table:items-center @xl/data-table:gap-3">
          <PaginationPageSize value={pageSize} options={pageSizeOptions} onValueChange={table.setPageSize} />
          <PaginationContent className="ml-0 gap-2 @xl/data-table:ml-auto @xl/data-table:gap-3">
            <PaginationItem className="flex-1 @xl/data-table:flex-none">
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

/**
 * The bar above the header while rows are selected: the count and Clear selection, then the
 * actions. Under 576 px it takes two lines. Actions that don't fit move into a More menu,
 * destructive ones first, then the last of the rest.
 */
function BulkBar<T>({
  count,
  onClear,
  actions,
  onAction,
  dense,
}: {
  count: number
  onClear: () => void
  actions: DataTableBulkAction<T>[]
  onAction: (action: DataTableBulkAction<T>) => void
  dense: boolean
}) {
  const buttonSize = dense ? "sm" : "default"
  const actionsRef = React.useRef<HTMLDivElement>(null)
  const measureRef = React.useRef<HTMLDivElement>(null)
  // How many of the non-destructive actions stay on the bar; null when every action fits.
  const [inlineCount, setInlineCount] = React.useState<number | null>(null)

  React.useLayoutEffect(() => {
    const container = actionsRef.current
    const measure = measureRef.current
    if (!container || !measure) return
    const update = () => {
      const items = Array.from(measure.children) as HTMLElement[]
      const more = items.pop()!
      const gap = parseFloat(getComputedStyle(container).columnGap) || 0
      const width = (widths: number[]) =>
        widths.reduce((total, each) => total + each, 0) + gap * Math.max(0, widths.length - 1)
      const available = container.clientWidth
      const widths = items.map((item) => item.offsetWidth)
      if (width(widths) <= available) return setInlineCount(null)
      const kept = widths.filter((_, index) => !actions[index].destructive)
      let fit = kept.length
      while (fit > 0 && width(kept.slice(0, fit)) + gap + more.offsetWidth > available) fit--
      setInlineCount(fit)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [actions, buttonSize])

  const safe = actions.filter((action) => !action.destructive)
  const inline = inlineCount === null ? actions : safe.slice(0, inlineCount)
  const overflow = inlineCount === null ? [] : [...safe.slice(inlineCount), ...actions.filter((a) => a.destructive)]

  const actionButton = (action: DataTableBulkAction<T>, measuring = false) => (
    <Button
      key={action.label}
      variant={action.destructive ? "destructive" : "secondary"}
      size={buttonSize}
      tabIndex={measuring ? -1 : undefined}
      onClick={measuring ? undefined : () => onAction(action)}
    >
      {action.icon && <action.icon aria-hidden="true" />}
      {action.label}
    </Button>
  )

  return (
    <div
      data-slot="data-table-bulk-bar"
      className="relative flex flex-col gap-2 border-b border-border bg-primary-subtle px-4 py-2 @xl/data-table:flex-row @xl/data-table:items-center @xl/data-table:gap-3"
    >
      <div className="flex items-center gap-3">
        <span role="status" className="font-semibold">
          {count} selected
        </span>
        <Button variant="tertiary" size={buttonSize} onClick={onClear}>
          Clear selection
        </Button>
      </div>
      <div
        ref={actionsRef}
        className="flex min-w-0 items-center gap-2 @xl/data-table:flex-1 @xl/data-table:justify-end @xl/data-table:gap-3"
      >
        {inline.map((action) => actionButton(action))}
        {overflow.length > 0 && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="tertiary"
                size={dense ? "icon-sm" : "icon"}
                aria-label="More actions"
                className="shrink-0"
              >
                <MoreHorizontal aria-hidden="true" className="size-(--mz-size-icon)" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" density={dense ? "dense" : "default"}>
              {overflow.map((action, index) => (
                <React.Fragment key={action.label}>
                  {action.destructive && index > 0 && !overflow[index - 1].destructive && <DropdownMenuSeparator />}
                  <DropdownMenuItem
                    variant={action.destructive ? "destructive" : "default"}
                    onSelect={() => onAction(action)}
                  >
                    {action.icon && <action.icon aria-hidden="true" />}
                    {action.label}
                  </DropdownMenuItem>
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {/* Every action at full size, plus the More button, out of sight: their widths decide what fits. */}
      <div
        ref={measureRef}
        aria-hidden="true"
        inert
        className="invisible absolute top-0 left-0 flex h-0 overflow-hidden whitespace-nowrap"
      >
        {actions.map((action) => actionButton(action, true))}
        <Button tabIndex={-1} variant="tertiary" size={dense ? "icon-sm" : "icon"}>
          <MoreHorizontal aria-hidden="true" className="size-(--mz-size-icon)" />
        </Button>
      </div>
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
      // Sticky and as wide as the visible part, so the message stays centred in what can be seen
      // when the table is wider than its box.
      className="sticky left-0 flex min-h-78 w-(--data-table-visible-width) flex-col items-center justify-center gap-4 p-8 text-center whitespace-normal"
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
