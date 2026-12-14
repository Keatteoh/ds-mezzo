import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-(--mz-size-control-md) w-full min-w-0 rounded-md border border-field bg-card px-3 text-base text-foreground transition-colors duration-(--mz-duration-base) ease-(--mz-easing-standard) outline-ring -outline-offset-2 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-placeholder hover:border-field-hover focus-visible:outline-2 focus-visible:outline-solid disabled:pointer-events-none disabled:border-border disabled:bg-disabled disabled:text-disabled-foreground disabled:placeholder:text-disabled-foreground motion-reduce:transition-none aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:not-focus-visible:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
