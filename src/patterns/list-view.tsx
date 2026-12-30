import * as React from "react"
import { cn } from "cn"

// From the Kalka ListView component (Patterns page): Header, Toolbar, Active filters, Content and
// Toast region slots on bg/canvas. Wide: the header sits on the body, which has 24 px at the sides
// and bottom and 16 px between its parts. Below 672 px of its own width (the same container width
// as PageHeader) the toolbar takes 16 px padding, the chips 16 px at the sides and bottom, and the
// content runs edge to edge.

type ListViewProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The PageHeader. */
  header: React.ReactNode
  /** The SearchBar, then the FilterPanel. The SearchBar is 360 px wide, or fills a narrow row. */
  toolbar?: React.ReactNode
  /** The ActiveFilters. Takes no space while it has no chips. */
  activeFilters?: React.ReactNode
  /** The list, usually a DataTable, in whichever state it is in. */
  children: React.ReactNode
  /** The page's Toaster. Leave it out when the app already has one at its root. */
  toastRegion?: React.ReactNode
}

/**
 * A page that lists things: what it is, a way to search and filter, the list, and its toasts. It
 * only places the parts; the page owns the search, filters and rows and passes them to each part.
 */
function ListView({
  header,
  toolbar,
  activeFilters,
  children,
  toastRegion,
  className,
  ...props
}: ListViewProps) {
  return (
    <div
      data-slot="list-view"
      className={cn("@container/list-view bg-background text-foreground", className)}
      {...props}
    >
      {header}
      <div className="flex flex-col @2xl/list-view:gap-4 @2xl/list-view:px-6 @2xl/list-view:pb-6">
        {toolbar && (
          <div
            data-slot="list-view-toolbar"
            className="flex items-center gap-3 p-4 @2xl/list-view:p-0 [&>[data-slot=search-bar]]:min-w-0 [&>[data-slot=search-bar]]:flex-1 @2xl/list-view:[&>[data-slot=search-bar]]:max-w-90"
          >
            {toolbar}
          </div>
        )}
        {activeFilters && (
          <div
            data-slot="list-view-active-filters"
            className="px-4 pb-4 empty:hidden @2xl/list-view:p-0"
          >
            {activeFilters}
          </div>
        )}
        <div data-slot="list-view-content" className="min-w-0">
          {children}
        </div>
      </div>
      {toastRegion}
    </div>
  )
}

export { ListView }
export type { ListViewProps }
