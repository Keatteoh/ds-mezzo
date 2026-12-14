import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// From the Kalka Button: default is its Primary type, secondary its Secondary, ghost its
// Tertiary. Outline, destructive and link have no Kalka design and share only the shape,
// type, focus ring and disabled look.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-base font-semibold whitespace-nowrap transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:pointer-events-none disabled:text-disabled-foreground motion-reduce:transition-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed disabled:bg-disabled",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground disabled:bg-disabled dark:border-input dark:bg-input/30 dark:hover:bg-input/50 dark:disabled:border-border dark:disabled:bg-disabled",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover focus-visible:outline-secondary-pressed active:bg-secondary-pressed aria-expanded:bg-secondary-hover disabled:bg-disabled",
        ghost:
          "text-accent-foreground hover:bg-accent active:bg-accent active:text-foreground aria-expanded:bg-accent",
        destructive:
          "bg-destructive/10 text-destructive-text hover:bg-destructive/20 disabled:bg-disabled dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:disabled:bg-disabled",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-(--mz-size-control-md) gap-2 px-6 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5 [&_svg:not([class*='size-'])]:size-(--mz-size-icon)",
        // No control token for xs: it keeps shadcn's size, for dense layouts only.
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-(--mz-size-control-sm) gap-1.5 px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        lg: "h-(--mz-size-control-lg) gap-2 px-8 has-data-[icon=inline-end]:pr-7 has-data-[icon=inline-start]:pl-7 [&_svg:not([class*='size-'])]:size-6",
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

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
