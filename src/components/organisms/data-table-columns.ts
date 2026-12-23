import type * as React from "react"
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  type CellData,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table"

/**
 * The locale every DataTable formats with unless it is given another. en-GB with the narrow
 * currency symbol gives "$12,480.00" and "18 Dec 2026", as in the Kalka DataTable frames.
 */
const DEFAULT_LOCALE = "en-GB"

/** Per column: its width class (from Kalka), the body cell's classes, and its skeleton. */
type DataTableColumnMeta = {
  /** A Tailwind width for the column, such as "w-30". Leave it out to share what's left. */
  width?: string
  cellClassName?: string
  /** What the column shows while loading. Defaults to a short text bar. */
  skeleton?: React.ReactNode
}

/** A row action in the row menu, or a bulk action in the bulk bar. */
type DataTableActionItem<TArgs extends unknown[]> = {
  label: string
  /** A Lucide (or any SVG) icon component. Row menu items show it; bulk buttons show it if given. */
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>
  onSelect: (...args: TArgs) => void
  /** Red text in the menu, the Destructive button in the bulk bar. A separator comes before it. */
  destructive?: boolean
}

/** Gets the row it was chosen on. */
type DataTableRowAction<T> = DataTableActionItem<[row: T]>
/** Gets the ids and rows of every selected row, on any page. */
type DataTableBulkAction<T> = DataTableActionItem<[ids: string[], rows: T[]]>

type DataTableTableMeta = {
  locale: string
  /** Row type erased here; DataTable passes its own T. */
  rowActions?: DataTableRowAction<never>[]
  getRowLabel: (row: never) => string
}

const dataTableFeatures = tableFeatures({
  columnMeta: metaHelper<DataTableColumnMeta>(),
  // Locale and row actions travel in table meta, so changing them doesn't rebuild the columns.
  tableMeta: metaHelper<DataTableTableMeta>(),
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

type DataTableFeatures = typeof dataTableFeatures

/** One column for DataTable<T>. Make them with `createDataTableColumnHelper<T>()`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- columns mix value types
type DataTableColumn<T extends RowData> = ColumnDef<DataTableFeatures, T, any>

/**
 * The TanStack column helper for DataTable, typed for its features: `accessor`, `display` and
 * `columns`. Sorting uses the sortFn names "alphanumeric", "text" and "basic".
 */
const createDataTableColumnHelper = <T extends RowData>() => createColumnHelper<DataTableFeatures, T>()

/** Money in the table's locale: "$12,480.00" in en-GB with USD. */
const formatAmount = (amount: number, locale = DEFAULT_LOCALE, currency = "USD") =>
  new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" }).format(amount)

/** An ISO date (2026-12-18) in the table's locale: "18 Dec 2026" in en-GB. */
const formatDate = (iso: string, locale = DEFAULT_LOCALE) =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`)
  )

export { createDataTableColumnHelper, dataTableFeatures, DEFAULT_LOCALE, formatAmount, formatDate }
export type {
  CellData,
  DataTableBulkAction,
  DataTableColumn,
  DataTableColumnMeta,
  DataTableFeatures,
  DataTableRowAction,
  DataTableTableMeta,
}
