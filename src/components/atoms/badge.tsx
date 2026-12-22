import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// From the Kalka Badge (Components page). Variant -> Kalka Tone. A badge is a static label:
// it isn't focusable and has no hover, pressed or disabled state. Put a lucide icon before the
// label so the status isn't told by colour alone; it is sized to 14 px and takes the text colour.
const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center gap-(--mz-space-4) rounded-sm px-2 text-xs leading-4 font-semibold whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3.5 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        neutral: "bg-muted text-muted-foreground",
        primary: "bg-primary-subtle text-primary-text",
        success: "bg-success-subtle text-success-text",
        warning: "bg-warning-subtle text-warning-text",
        danger: "bg-destructive-subtle text-destructive-text",
        info: "bg-info-subtle text-info-text",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
)

function Badge({
  className,
  variant = "neutral",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
