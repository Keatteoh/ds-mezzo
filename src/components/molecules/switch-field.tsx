import * as React from "react"
import { cn } from "cn"

import { Switch } from "@/components/atoms/switch"
import { Label } from "@/components/atoms/label"

type SwitchFieldProps = React.ComponentProps<typeof Switch> & { label: React.ReactNode }

/** A switch with its label. `className` goes on the wrapper. */
function SwitchField({ label, id, disabled, className, ...props }: SwitchFieldProps) {
  const generatedId = React.useId()
  const controlId = id ?? generatedId

  return (
    <div
      data-slot="switch-field"
      data-disabled={disabled}
      className={cn("group flex min-h-(--mz-size-control-md) w-fit items-center gap-3", className)}
    >
      <Switch id={controlId} disabled={disabled} {...props} />
      <Label htmlFor={controlId} className="text-base font-normal">
        {label}
      </Label>
    </div>
  )
}

export { SwitchField }
