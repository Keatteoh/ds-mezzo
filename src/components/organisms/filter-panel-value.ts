// The FilterPanel's value: what the app stores, filters its rows by and turns into chips.

/** The applied filters. Statuses and the vendor are option values; amounts are plain numbers. */
type FilterPanelValue = {
  statuses: string[]
  /** One vendor, or null for any vendor. */
  vendor: string | null
  /** Inclusive lower bound, or null for none. */
  minAmount: number | null
  /** Inclusive upper bound, or null for none. */
  maxAmount: number | null
}

type FilterPanelOption = { value: string; label: string }

/** No filters applied. */
const emptyFilters: FilterPanelValue = { statuses: [], vendor: null, minAmount: null, maxAmount: null }

/** One per status, one for the vendor and one for the amount range: the number of chips. */
function countFilters(value: FilterPanelValue) {
  return (
    value.statuses.length +
    (value.vendor ? 1 : 0) +
    (value.minAmount !== null || value.maxAmount !== null ? 1 : 0)
  )
}

export { countFilters, emptyFilters }
export type { FilterPanelOption, FilterPanelValue }
