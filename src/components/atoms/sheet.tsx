import * as React from "react"
import { cn } from "cn"
import { Dialog as SheetPrimitive } from "radix-ui"
import { XIcon } from "lucide-react"

import { Button } from "@/components/atoms/button"

// From the Kalka FilterPanel / Mobile frame (Components page): a panel on bg/surface that slides
// up from the bottom edge over an overlay/scrim backdrop. Radius lg on the top corners only, no
// border and no shadow (an atom). The header is 52 px: a 16 px semibold title and a Close button
// (Tertiary icon) with a border/default line below. It slides in over --mz-duration-slow with
// --mz-easing-emphasized and out over --mz-duration-fast; with reduced motion it only appears.
// Only the bottom side is designed.

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-scrim data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-open:duration-(--mz-duration-base) data-closed:duration-(--mz-duration-fast) ease-(--mz-easing-standard) motion-reduce:animate-none!",
        className
      )}
      {...props}
    />
  )
}

type SheetContentProps = React.ComponentProps<typeof SheetPrimitive.Content> & {
  /** Where to render the sheet. Defaults to `document.body`; stories pass a framed box. */
  container?: HTMLElement | null
}

function SheetContent({ className, children, container, ...props }: SheetContentProps) {
  return (
    <SheetPrimitive.Portal container={container}>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100%-3rem)] flex-col rounded-t-lg bg-card text-card-foreground outline-none data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom data-open:duration-(--mz-duration-slow) data-open:ease-(--mz-easing-emphasized) data-closed:duration-(--mz-duration-fast) data-closed:ease-(--mz-easing-standard) motion-reduce:animate-none!",
          className
        )}
        {...props}
      >
        {children}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

type SheetHeaderProps = React.ComponentProps<"div"> & {
  /** The Close button's accessible name. */
  closeLabel?: string
}

/** The title row: put a SheetTitle in it. The Close button comes last. */
function SheetHeader({ className, children, closeLabel = "Close", ...props }: SheetHeaderProps) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex h-13 shrink-0 items-center justify-between border-b border-border pr-1 pl-4", className)}
      {...props}
    >
      {children}
      <SheetPrimitive.Close asChild>
        <Button variant="tertiary" size="icon" aria-label={closeLabel}>
          <XIcon aria-hidden="true" />
        </Button>
      </SheetPrimitive.Close>
    </div>
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("flex shrink-0 items-center gap-3 border-t border-border px-4 py-3", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-base font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger }
