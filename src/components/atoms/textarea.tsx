import * as React from "react"
import { cn } from "cn"

/** Starts at the Kalka height (112 px) and grows with its content. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "block field-sizing-content min-h-28 w-full min-w-0 resize-none rounded-md border border-field bg-card px-3 py-2.5 text-base text-foreground transition-colors duration-(--mz-duration-base) ease-(--mz-easing-standard) outline-ring -outline-offset-2 placeholder:text-placeholder hover:border-field-hover focus-visible:outline-2 focus-visible:outline-solid disabled:pointer-events-none disabled:border-border disabled:bg-disabled disabled:text-disabled-foreground disabled:placeholder:text-disabled-foreground motion-reduce:transition-none aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:not-focus-visible:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
