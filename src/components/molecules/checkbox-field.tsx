import * as React from "react"
import { cn } from "cn"

import { Checkbox } from "@/components/atoms/checkbox"
import { Label } from "@/components/atoms/label"

type CheckboxFieldProps = React.ComponentProps<typeof Checkbox> & { label: React.ReactNode }

/** A checkbox with its label. `className` goes on the wrapper. */
function CheckboxField({ label, id, disabled, className, ...props }: CheckboxFieldProps) {
  const generatedId = React.useId()
  const controlId = id ?? generatedId

  return (
    <div
      data-slot="checkbox-field"
      data-disabled={disabled}
      className={cn("group flex min-h-(--mz-size-control-md) w-fit items-center gap-3", className)}
    >
      <Checkbox id={controlId} disabled={disabled} className="m-0.5" {...props} />
      <Label htmlFor={controlId} className="text-base font-normal">
        {label}
      </Label>
    </div>
  )
}

export { CheckboxField }
