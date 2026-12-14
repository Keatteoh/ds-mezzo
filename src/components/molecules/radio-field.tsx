import * as React from "react"
import { cn } from "cn"

import { RadioGroupItem } from "@/components/atoms/radio-group"
import { Label } from "@/components/atoms/label"

type RadioFieldProps = React.ComponentProps<typeof RadioGroupItem> & { label: React.ReactNode }

/** One labelled option. Use it inside a `RadioGroup`. `className` goes on the wrapper. */
function RadioField({ label, id, disabled, className, ...props }: RadioFieldProps) {
  const generatedId = React.useId()
  const controlId = id ?? generatedId

  return (
    <div
      data-slot="radio-field"
      data-disabled={disabled}
      className={cn("group flex min-h-(--mz-size-control-md) w-fit items-center gap-3", className)}
    >
      <RadioGroupItem id={controlId} disabled={disabled} className="m-0.5" {...props} />
      <Label htmlFor={controlId} className="text-base font-normal">
        {label}
      </Label>
    </div>
  )
}

export { RadioField }
