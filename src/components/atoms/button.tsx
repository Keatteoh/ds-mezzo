import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// From the Kalka Button (Components page). Variant -> Kalka Type: default = Primary,
// destructive = Destructive (Primary in red), secondary = Secondary (outlined in primary),
// tertiary = Tertiary (link style; Pressed, and open as a menu trigger, fill with primary/subtle). Every type has Default, Hover, Pressed, Focus, Disabled
// and Loading states, and an optional icon on either side of the label, 4 px away.
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-base font-semibold whitespace-nowrap transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:text-disabled-foreground motion-reduce:transition-none data-loading:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed disabled:bg-disabled",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-pressed disabled:bg-disabled",
        secondary:
          "border-primary text-primary-text hover:border-primary-hover hover:bg-primary-subtle hover:text-primary-hover active:border-primary-pressed active:bg-primary-subtle active:text-primary-pressed aria-expanded:bg-primary-subtle disabled:border-transparent disabled:bg-disabled",
        tertiary:
          "text-primary-text underline underline-offset-4 hover:text-primary-hover active:bg-primary-subtle active:text-primary-pressed aria-expanded:bg-primary-subtle aria-expanded:text-primary-pressed disabled:no-underline",
      },
      size: {
        default:
          "h-(--mz-size-control-md) gap-(--mz-space-4) px-6 [&_svg:not([class*='size-'])]:size-(--mz-size-icon)",
        // No control token for xs: it keeps shadcn's size, for dense layouts only.
        xs: "h-6 gap-(--mz-space-4) px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-(--mz-size-control-sm) gap-(--mz-space-4) px-4 text-sm",
        lg: "h-(--mz-size-control-lg) gap-(--mz-space-4) px-8 [&_svg:not([class*='size-'])]:size-6",
        icon: "size-(--mz-size-control-md) [&_svg:not([class*='size-'])]:size-(--mz-size-icon)",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-(--mz-size-control-sm)",
        "icon-lg": "size-(--mz-size-control-lg) [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** The Kalka spinner: a faint full track with a quarter arc, drawn in the label colour. */
function Spinner() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden="true"
      className="absolute size-(--mz-size-icon) animate-[spin_var(--mz-duration-spin)_linear_infinite] motion-reduce:animate-none"
    >
      <circle cx="12" cy="12" r="9" opacity={0.3} />
      <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round" />
    </svg>
  )
}

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /**
     * The action this button started is in progress. Shows a spinner over the label (the
     * width doesn't change) and ignores clicks, taps, Enter and Space until it is false
     * again. The button stays focusable. Not supported with `asChild`.
     */
    loading?: boolean
    /** Icon before the label, such as a lucide icon. Sized to `--mz-size-icon`. */
    iconLeft?: React.ReactNode
    /** Icon after the label. */
    iconRight?: React.ReactNode
  }

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  iconLeft,
  iconRight,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  const isLoading = loading && !asChild
  // asChild passes a single child through, so the icons go inside the caller's element.
  const content = asChild ? (
    children
  ) : (
    <>
      {iconLeft}
      {children}
      {iconRight}
    </>
  )

  return (
    <Comp
      {...props}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={isLoading || undefined}
      aria-busy={isLoading || undefined}
      aria-disabled={isLoading || props["aria-disabled"]}
      className={cn(buttonVariants({ variant, size, className }))}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        if (isLoading) {
          // Blocks repeat activation, including implicit form submission.
          event.preventDefault()
          return
        }
        onClick?.(event)
      }}
    >
      {isLoading ? (
        <>
          {/* Transparent, not hidden: it keeps the width and the accessible name. */}
          <span className="inline-flex items-center gap-[inherit] opacity-0">{content}</span>
          <Spinner />
          <span className="sr-only">Loading</span>
        </>
      ) : (
        content
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
