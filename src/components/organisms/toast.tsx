"use client"

import * as React from "react"
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react"
import { Toast as ToastPrimitive } from "radix-ui"
import { cn } from "cn"

import { Button } from "@/components/atoms/button"
import { toast, useToastRecords } from "./toast-store"

// From the Kalka Toast (Components page): Tone Neutral, Success, Warning, Danger and Info, State
// Default and Focus. 360 px wide on bg/surface with a border/default hairline and radius md;
// a 20 px status icon in the tone's text colour (none for Neutral); a 14 px title and description;
// an optional action (Tertiary Button, small); a 36 px close button. Built on Radix Toast.

type ToastTone = "neutral" | "success" | "warning" | "danger" | "info"

const toneIcons: Record<ToastTone, React.ComponentType<React.SVGProps<SVGSVGElement>> | null> = {
  neutral: null,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  info: Info,
}

const toneIconColors: Record<ToastTone, string> = {
  neutral: "",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-destructive-text",
  info: "text-info-text",
}

/**
 * Wrap the app (or a story) once, around the toasts and the viewport. Toasts close after
 * `duration` ms (5 s by default); a Danger toast stays until it is dismissed. People can swipe a
 * toast to the right to dismiss it, and F8 moves keyboard focus to the newest one.
 */
function ToastProvider({
  duration = 5000,
  swipeDirection = "right",
  label = "Notification",
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Provider>) {
  return (
    <ToastPrimitive.Provider
      duration={duration}
      swipeDirection={swipeDirection}
      label={label}
      {...props}
    />
  )
}

/** Where toasts appear: bottom right, newest last, 8 px apart. Place it once, inside the provider. */
function ToastViewport({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.Viewport>) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "fixed right-0 bottom-0 z-50 m-0 flex max-h-screen w-full list-none flex-col gap-2 p-6 outline-none sm:max-w-102",
        className
      )}
      {...props}
    />
  )
}

type ToastAction = {
  /** The button text, such as "Undo". Keep it to one or two words. */
  label: string
  /**
   * How to do the same thing without the toast, read to screen reader users, who may not reach
   * it in time. Required by Radix: a toast is never the only way to do something.
   */
  altText: string
  onClick?: () => void
}

type ToastProps = Omit<React.ComponentProps<typeof ToastPrimitive.Root>, "title"> & {
  /** Kalka Tone. Sets the icon and its colour; Danger also stays until it is dismissed. */
  tone?: ToastTone
  /** What happened, in a few words. */
  title: React.ReactNode
  /** One sentence more, if the title isn't enough. */
  description?: React.ReactNode
  /** One follow-up action, such as Undo or Try again. */
  action?: ToastAction
  /** Accessible name of the close button. */
  closeLabel?: string
}

function Toast({
  className,
  tone = "neutral",
  title,
  description,
  action,
  closeLabel = "Dismiss",
  duration,
  type,
  ...props
}: ToastProps) {
  const Icon = toneIcons[tone]

  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-tone={tone}
      // Errors are announced at once and wait to be read; the rest are polite and time out.
      type={type ?? (tone === "danger" ? "foreground" : "background")}
      duration={duration ?? (tone === "danger" ? Infinity : undefined)}
      className={cn(
        "group/toast pointer-events-auto relative flex w-full items-start gap-3 rounded-md border border-border bg-card py-2 pr-2 pl-4 text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
        // Enter: rises 8 px and fades in. Leave: fades out. Swipe: follows the finger, then slides off.
        "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2 data-[state=open]:duration-(--mz-duration-base) data-[state=open]:ease-(--mz-easing-emphasized)",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-(--mz-duration-fast) data-[state=closed]:ease-(--mz-easing-standard)",
        "data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=cancel]:duration-(--mz-duration-fast) data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x)",
        // Important: the data-state animations above are more specific than a plain variant.
        "motion-reduce:animate-none! motion-reduce:transition-none!",
        className
      )}
      {...props}
    >
      {Icon && (
        <Icon
          aria-hidden="true"
          className={cn("mt-2 size-(--mz-size-icon) shrink-0", toneIconColors[tone])}
        />
      )}
      <div className={cn("flex min-w-0 flex-1 flex-col pt-2", !action && "pb-2")}>
        <ToastPrimitive.Title className="text-sm leading-5 font-semibold text-foreground">
          {title}
        </ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description className="text-sm leading-5 text-muted-foreground">
            {description}
          </ToastPrimitive.Description>
        )}
        {action && (
          <ToastPrimitive.Action altText={action.altText} asChild>
            <Button
              data-toast-part="action"
              variant="tertiary"
              size="sm"
              // Pulled 4 px left so the label lines up with the text; the focus ring sits on
              // the button's edge so it clears the description above.
              className="-mx-1 self-start px-1 focus-visible:outline-offset-0"
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          </ToastPrimitive.Action>
        )}
      </div>
      <ToastPrimitive.Close asChild>
        <Button data-toast-part="close" variant="tertiary" size="icon-sm" aria-label={closeLabel}>
          <X aria-hidden="true" className="size-(--mz-size-icon)" />
        </Button>
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  )
}

type ToasterProps = Omit<React.ComponentProps<typeof ToastPrimitive.Provider>, "children"> & {
  /** Extra classes for the viewport, such as a different corner. */
  viewportClassName?: string
}

/**
 * Place once near the root of the app. It holds the provider, the viewport and every toast sent
 * with `toast()`, so components that show a toast keep no state of their own.
 */
function Toaster({ viewportClassName, ...props }: ToasterProps) {
  const records = useToastRecords()

  return (
    <ToastProvider {...props}>
      {records.map(({ id, open, ...options }) => (
        <Toast
          key={id}
          {...options}
          open={open}
          onOpenChange={(next) => {
            if (!next) toast.dismiss(id)
          }}
        />
      ))}
      <ToastViewport className={viewportClassName} />
    </ToastProvider>
  )
}

export { Toast, Toaster, ToastProvider, ToastViewport }
export type { ToastAction, ToasterProps, ToastProps, ToastTone }
