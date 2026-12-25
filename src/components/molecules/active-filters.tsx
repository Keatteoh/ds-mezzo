import * as React from "react"
import { cn } from "cn"
import { XIcon } from "lucide-react"

import { Button } from "@/components/atoms/button"

// From the Kalka Filter chip component (Default, Hover, Focus) and the Active filters frames
// (Components page). A chip is 32 px tall on primary/subtle, fully rounded, 12 px in on the left:
// a 14/20 medium label in text/primary, 4 px, then a 24 px round Remove button with a 16 px x in
// primary/text. Hover fills the button with bg/surface; keyboard focus rings it in focus/ring.
// Chips wrap 8 px apart, with Clear all (Tertiary, small) after the last one.

type ActiveFilter = {
  /** Stable id, passed back to `onRemove`. */
  id: string
  /** What the chip says, such as "Status: In review". */
  label: string
}

type ActiveFiltersProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The applied filters, one chip each, in this order. With none, nothing is rendered. */
  filters: ActiveFilter[]
  /** Called with a chip's id when its Remove button is pressed. */
  onRemove: (id: string) => void
  /** Called when Clear all is pressed. */
  onClearAll: () => void
  /** The group's accessible name. */
  label?: string
  clearAllLabel?: string
  /** Builds each Remove button's accessible name from the chip label. */
  removeLabel?: (label: string) => string
  /**
   * Where focus goes when the chips are all gone (Clear all, or removing the last chip), since the
   * group then disappears. Usually the Filters trigger or the search field.
   */
  returnFocusRef?: React.RefObject<HTMLElement | null>
}

const defaultRemoveLabel = (label: string) => `Remove ${label}`

/**
 * The applied filters as removable chips, with Clear all. Controlled: the app owns the filters and
 * updates them in `onRemove` and `onClearAll`.
 */
function ActiveFilters({
  filters,
  onRemove,
  onClearAll,
  label = "Active filters",
  clearAllLabel = "Clear all",
  removeLabel = defaultRemoveLabel,
  returnFocusRef,
  className,
  ...props
}: ActiveFiltersProps) {
  const removeButtons = React.useRef(new Map<string, HTMLButtonElement>())
  // After a chip goes, focus moves to the chip that took its place, or else the one before it, so
  // keyboard users keep their place. With no chips left it goes to `returnFocusRef`.
  const pendingFocus = React.useRef<number | null>(null)

  React.useEffect(() => {
    const index = pendingFocus.current
    if (index === null) return
    pendingFocus.current = null
    if (filters.length === 0) {
      returnFocusRef?.current?.focus()
      return
    }
    const next = filters[Math.min(index, filters.length - 1)]
    removeButtons.current.get(next.id)?.focus()
  }, [filters, returnFocusRef])

  if (filters.length === 0) return null

  return (
    <div
      role="group"
      aria-label={label}
      data-slot="active-filters"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {filters.map((filter, index) => (
        <span
          key={filter.id}
          data-slot="filter-chip"
          className="inline-flex h-8 max-w-full items-center gap-1 rounded-full bg-primary-subtle pr-1 pl-3 text-sm font-medium text-foreground"
        >
          <span className="truncate">{filter.label}</span>
          <button
            type="button"
            ref={(node) => {
              if (node) removeButtons.current.set(filter.id, node)
              else removeButtons.current.delete(filter.id)
            }}
            aria-label={removeLabel(filter.label)}
            onClick={() => {
              pendingFocus.current = index
              onRemove(filter.id)
            }}
            className="relative grid size-6 shrink-0 place-items-center rounded-full text-primary-text transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) after:absolute after:-inset-1 hover:bg-card focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid motion-reduce:transition-none"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </button>
        </span>
      ))}
      <Button
        type="button"
        variant="tertiary"
        size="sm"
        onClick={() => {
          pendingFocus.current = 0
          onClearAll()
        }}
      >
        {clearAllLabel}
      </Button>
    </div>
  )
}

export { ActiveFilters }
export type { ActiveFilter, ActiveFiltersProps }
