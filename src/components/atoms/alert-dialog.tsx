import * as React from "react"
import { cn } from "cn"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"
import { CircleAlertIcon } from "lucide-react"

import { Button } from "@/components/atoms/button"

// From the Kalka AlertDialog frames (Components page): an overlay/scrim backdrop; a 440 px box on
// bg/surface with a border/default hairline, radius lg and 24 px padding and gaps, no shadow (an
// atom). The title is 18 px semibold text/primary, the description 14 px text/secondary. The
// footer puts Cancel (Secondary) then the action on the right; when the box is narrow (under 384 px
// inside, phones) the buttons stack full width with the action on top. Focus starts on Cancel.

const fade =
  "data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-open:duration-(--mz-duration-base) data-closed:duration-(--mz-duration-fast) ease-(--mz-easing-standard) motion-reduce:animate-none!"

function AlertDialog({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn("fixed inset-0 z-50 bg-scrim", fade, className)}
      {...props}
    />
  )
}

type AlertDialogContentProps = React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  /**
   * The confirmed action is running. Escape no longer closes the dialog and the box is marked
   * `aria-busy`. Also set `loading` on the action and `disabled` on Cancel.
   */
  busy?: boolean
  /** Where to render the dialog. Defaults to `document.body`; stories pass a framed box. */
  container?: HTMLElement | null
}

function AlertDialogContent({ className, busy = false, container, onEscapeKeyDown, ...props }: AlertDialogContentProps) {
  return (
    <AlertDialogPortal container={container}>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        aria-busy={busy || undefined}
        onEscapeKeyDown={(event) => {
          if (busy) event.preventDefault()
          onEscapeKeyDown?.(event)
        }}
        className={cn(
          "@container/alert-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-110 -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-lg border border-border bg-card p-6 text-card-foreground outline-none",
          fade,
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn("flex flex-col gap-2", className)} {...props} />
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-3 *:w-full @sm/alert-dialog:flex-row @sm/alert-dialog:justify-end @sm/alert-dialog:*:w-auto",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-lg leading-7 font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-sm leading-5 text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * Why the action failed, between the description and the buttons. Announced as an alert. The
 * icon is danger/default and the text danger/text, so the message doesn't rely on colour alone.
 */
function AlertDialogError({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-error"
      role="alert"
      className={cn("flex items-start gap-2 text-sm leading-5 text-destructive-text", className)}
      {...props}
    >
      <CircleAlertIcon aria-hidden="true" className="size-(--mz-size-icon) shrink-0 text-destructive" />
      <p className="min-w-0 flex-1">{children}</p>
    </div>
  )
}

type ButtonOptions = Pick<
  React.ComponentProps<typeof Button>,
  "variant" | "size" | "loading" | "iconLeft" | "iconRight"
>

/**
 * The confirming button. It closes the dialog when clicked; call `event.preventDefault()` in
 * `onClick` to keep it open while the action runs, then set `loading`. Use
 * `variant="destructive"` when the action deletes or can't be undone.
 */
function AlertDialogAction({
  variant = "default",
  size,
  loading,
  iconLeft,
  iconRight,
  children,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & ButtonOptions) {
  return (
    <AlertDialogPrimitive.Action asChild {...props}>
      <Button variant={variant} size={size} loading={loading} iconLeft={iconLeft} iconRight={iconRight}>
        {children}
      </Button>
    </AlertDialogPrimitive.Action>
  )
}

/** Closes the dialog without doing anything. Focus starts here when the dialog opens. */
function AlertDialogCancel({
  variant = "secondary",
  size,
  children,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & Pick<ButtonOptions, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Cancel asChild {...props}>
      <Button variant={variant} size={size}>
        {children}
      </Button>
    </AlertDialogPrimitive.Cancel>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogError,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
