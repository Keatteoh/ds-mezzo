"use client"

import * as React from "react"
import { cn } from "cn"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

/** Give it an accessible name with `aria-label` or `aria-labelledby`. */
function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

/** A 20 px circle. The `after` area makes the touch target 44 px. */
function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "peer group/radio relative flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-field bg-card transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) after:absolute after:-inset-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid motion-reduce:transition-none data-unchecked:enabled:hover:border-field-hover data-checked:border-2 data-checked:enabled:border-primary data-checked:enabled:hover:border-primary-hover disabled:pointer-events-none disabled:border-border disabled:bg-disabled",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-2.5 rounded-full bg-primary group-disabled/radio:bg-disabled-foreground"
      />
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
