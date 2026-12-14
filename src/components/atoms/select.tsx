"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

// The trigger is the Kalka Select. Kalka doesn't draw the open menu: SelectContent and
// SelectItem use shadcn's popover and accent roles until it does.
const Select = SelectPrimitive.Root
const SelectValue = SelectPrimitive.Value

function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        "flex h-(--mz-size-control-md) w-full min-w-0 items-center justify-between gap-2 rounded-md border border-field bg-card px-3 text-left text-base text-foreground transition-colors duration-(--mz-duration-base) ease-(--mz-easing-standard) outline-ring -outline-offset-2 select-none hover:border-field-hover focus-visible:outline-2 focus-visible:outline-solid disabled:pointer-events-none disabled:border-border disabled:bg-disabled disabled:text-disabled-foreground motion-reduce:transition-none data-placeholder:enabled:text-placeholder aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:not-focus-visible:outline-destructive [&>span]:truncate",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon
          aria-hidden
          className="size-(--mz-size-icon) shrink-0 text-muted-foreground in-disabled:text-disabled-foreground"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position="popper"
        sideOffset={4}
        className={cn(
          "z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-md border border-border bg-popover text-popover-foreground",
          className
        )}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "flex min-h-(--mz-size-control-md) cursor-default items-center justify-between gap-2 rounded-sm px-2 text-base outline-none select-none data-disabled:pointer-events-none data-disabled:text-disabled-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <CheckIcon aria-hidden className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }
