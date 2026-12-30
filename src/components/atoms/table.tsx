import * as React from "react"
import { cn } from "cn"

// From the Kalka Table header, Table row and Table row skeleton sets (Components page). Rows sit
// on bg/surface with border/default hairlines between them. Header 44 px (size/control-md), body
// rows 52 px (size/control-lg), 16 px cell padding; Density Dense makes the header and rows 36 px
// (size/control-sm) with 12 px padding. Hover is bg/canvas; a selected row (data-state="selected")
// is primary/subtle. Header labels are 14 px semibold text/secondary, left-aligned. No shadows.
// When the table is wider than its box, the box takes keyboard focus so it can be scrolled.

function Table({
  className,
  density = "default",
  containerProps,
  ...props
}: React.ComponentProps<"table"> & {
  /** dense = Kalka Density Dense: 36 px header and rows, 12 px cell padding. */
  density?: "default" | "dense"
  /** Props for the box that scrolls sideways, such as a ref or onScroll. */
  containerProps?: React.ComponentProps<"div">
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = React.useState(false)
  React.useImperativeHandle(containerProps?.ref, () => containerRef.current!, [])
  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () => setScrollable(container.scrollWidth > container.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    if (container.firstElementChild) observer.observe(container.firstElementChild)
    return () => observer.disconnect()
  }, [])

  // The box is named after the table; without a name it takes focus but isn't a region.
  const label = props["aria-label"]
  const labelledBy = props["aria-labelledby"]
  const scrollProps: React.ComponentProps<"div"> = scrollable
    ? {
        tabIndex: 0,
        ...((label || labelledBy) && {
          role: "region",
          "aria-label": label && !labelledBy ? `${label}, scrolls sideways` : undefined,
          "aria-labelledby": labelledBy,
        }),
      }
    : {}

  return (
    <div
      data-slot="table-container"
      {...scrollProps}
      {...containerProps}
      ref={containerRef}
      className={cn(
        "relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
        containerProps?.className
      )}
    >
      <table
        data-slot="table"
        data-density={density}
        className={cn("group/table w-full border-collapse text-sm leading-5 text-foreground", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:border-border [&_tr]:hover:bg-transparent", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-border font-semibold [&>tr]:last:border-b-0", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) hover:bg-background motion-reduce:transition-none data-[state=selected]:bg-primary-subtle",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-(--mz-size-control-md) px-4 text-left align-middle font-semibold whitespace-nowrap text-muted-foreground group-data-[density=dense]/table:h-(--mz-size-control-sm) group-data-[density=dense]/table:px-3",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-(--mz-size-control-lg) px-4 align-middle whitespace-nowrap group-data-[density=dense]/table:h-(--mz-size-control-sm) group-data-[density=dense]/table:px-3",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
