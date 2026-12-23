import * as React from "react"
import { cn } from "cn"

// From the Kalka Table row skeleton: flat bg/subtle shapes, radius sm. Kalka draws no shimmer or
// pulse, so the placeholder is still; size it with className to match the content it stands for.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-sm bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
