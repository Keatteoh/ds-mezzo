"use client"

import * as React from "react"
import { cn } from "cn"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"
import { CheckIcon, ChevronRightIcon, MinusIcon } from "lucide-react"

// From the Kalka "Row actions menu" (Components page, DataTable): bg/surface with a border/default
// hairline, radius md, 4 px padding and no shadow; 36 px items (size/control-sm) with a 16 px icon
// in text/secondary, 14 px text, the highlighted item on bg/canvas; a hairline separator; a
// destructive item in danger/text. density="dense" on the content makes items 32 px
// (size/control-xs) with 8 px side padding. Multi-select (checkbox) items draw the Checkbox atom's
// 20 px box on the left; single-select (radio) items draw a check on the right of the chosen one.

const contentClasses =
  "z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-48 origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground data-open:animate-in data-open:fade-in-0 data-open:duration-(--mz-duration-fast) data-open:ease-(--mz-easing-standard) data-closed:animate-out data-closed:fade-out-0 data-closed:duration-(--mz-duration-fast) data-closed:ease-(--mz-easing-standard) motion-reduce:animate-none!"

const itemClasses =
  "group/item relative flex h-(--mz-size-control-sm) cursor-default items-center gap-2 rounded-sm px-3 group-data-[density=dense]/menu:h-(--mz-size-control-xs) group-data-[density=dense]/menu:px-2 text-sm leading-5 text-foreground outline-hidden select-none focus:bg-background data-disabled:pointer-events-none data-disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground"

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  className,
  align = "start",
  sideOffset = 4,
  density = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content> & {
  /** dense = 32 px items (size/control-xs) with 8 px side padding, for dense tables and toolbars. */
  density?: "default" | "dense"
}) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-density={density}
        sideOffset={sideOffset}
        align={align}
        className={cn("group/menu", contentClasses, className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  /** destructive = Kalka danger/text for the label and icon, for actions such as Delete. */
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        itemClasses,
        "data-inset:pl-9 group-data-[density=dense]/menu:data-inset:pl-8 data-[variant=destructive]:text-destructive-text data-[variant=destructive]:*:[svg]:text-destructive-text",
        className
      )}
      {...props}
    />
  )
}

/**
 * One option in a multi-select menu: the Checkbox atom's 20 px box on the left, so it's clear that
 * several can be chosen. Keep the menu open between choices with `onSelect={(e) => e.preventDefault()}`.
 */
function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(itemClasses, className)}
      checked={checked}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="dropdown-menu-checkbox-item-box"
        className="mx-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-field bg-card transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) group-data-disabled/item:border-border group-data-disabled/item:bg-disabled group-data-[state=checked]/item:border-primary group-data-[state=checked]/item:bg-primary group-data-[state=indeterminate]/item:border-primary group-data-[state=indeterminate]/item:bg-primary motion-reduce:transition-none"
      >
        <DropdownMenuPrimitive.ItemIndicator className="grid place-content-center">
          {checked === "indeterminate" ? (
            <MinusIcon className="size-4 text-primary-foreground" />
          ) : (
            <CheckIcon className="size-4 text-primary-foreground group-data-disabled/item:text-disabled-foreground" />
          )}
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

/** One option in a single-select menu (inside DropdownMenuRadioGroup): a check on the right of the chosen one. */
function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        itemClasses,
        "pr-9 data-inset:pl-9 group-data-[density=dense]/menu:pr-8 group-data-[density=dense]/menu:data-inset:pl-8",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-3 flex items-center justify-center group-data-[density=dense]/menu:right-2"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className="size-4 text-primary-text group-data-disabled/item:text-disabled-foreground" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-3 py-2 text-xs leading-4 font-semibold text-muted-foreground data-inset:pl-9 group-data-[density=dense]/menu:px-2 group-data-[density=dense]/menu:py-1 group-data-[density=dense]/menu:data-inset:pl-8",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ml-auto text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(itemClasses, "data-inset:pl-9 data-open:bg-background", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      className={cn(contentClasses, className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
