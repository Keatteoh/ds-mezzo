"use client"

import * as React from "react"
import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon } from "lucide-react"

/** A 20 px box. The `after` area makes the touch target 44 px. */
function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-5 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-field bg-card transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) after:absolute after:-inset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid motion-reduce:transition-none data-unchecked:enabled:hover:border-field-hover data-checked:enabled:border-primary data-checked:enabled:bg-primary data-checked:enabled:text-primary-foreground data-checked:enabled:hover:border-primary-hover data-checked:enabled:hover:bg-primary-hover disabled:pointer-events-none disabled:border-border disabled:bg-disabled disabled:text-disabled-foreground",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current"
      >
        <CheckIcon className="size-4" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
