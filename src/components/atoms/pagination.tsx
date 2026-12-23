import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/atoms/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/atoms/select"

// From the Kalka Table pagination (Components page): "Rows per page" with an 88 px Select, then on
// the right the range ("1–10 of 46") in text/secondary and Previous and Next as Secondary buttons
// (small in dense tables). 8 px by 16 px padding, 12 px gaps. Kalka draws no page-number links,
// so shadcn's PaginationLink and PaginationEllipsis aren't included.

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("flex items-center gap-3 px-4 py-2 text-sm leading-5", className)}
      {...props}
    />
  )
}

/** The right-hand group: range, Previous and Next. */
function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("ml-auto flex items-center gap-3", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationButtonProps = Omit<React.ComponentProps<typeof Button>, "variant">

function PaginationPrevious({ children = "Previous", ...props }: PaginationButtonProps) {
  return (
    <Button data-slot="pagination-previous" variant="secondary" {...props}>
      {children}
    </Button>
  )
}

function PaginationNext({ children = "Next", ...props }: PaginationButtonProps) {
  return (
    <Button data-slot="pagination-next" variant="secondary" {...props}>
      {children}
    </Button>
  )
}

/** "1–10 of 46". Announced politely when it changes. */
function PaginationRange({
  from,
  to,
  total,
  className,
  ...props
}: React.ComponentProps<"span"> & { from: number; to: number; total: number }) {
  return (
    <span
      data-slot="pagination-range"
      aria-live="polite"
      className={cn("text-muted-foreground tabular-nums", className)}
      {...props}
    >
      {from}–{to} of {total}
    </span>
  )
}

/** "Rows per page" and its Select. */
function PaginationPageSize({
  value,
  options = [10, 25, 50],
  onValueChange,
  label = "Rows per page",
  className,
}: {
  value: number
  options?: number[]
  onValueChange?: (pageSize: number) => void
  label?: string
  className?: string
}) {
  const labelId = React.useId()
  return (
    <div data-slot="pagination-page-size" className={cn("flex items-center gap-3", className)}>
      <span id={labelId} className="text-muted-foreground">
        {label}
      </span>
      <Select value={String(value)} onValueChange={(next) => onValueChange?.(Number(next))}>
        <SelectTrigger aria-labelledby={labelId} className="w-22">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationRange,
  PaginationPageSize,
}
