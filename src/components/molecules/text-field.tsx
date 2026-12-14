import * as React from "react"
import { cn } from "cn"
import { CircleAlertIcon } from "lucide-react"

import { Input } from "@/components/atoms/input"
import { Label } from "@/components/atoms/label"

type TextFieldProps = Omit<React.ComponentProps<"input">, "aria-invalid"> & {
  label: React.ReactNode
  /** Guidance below the field. Replaced by `error` when there is one. */
  helperText?: React.ReactNode
  /** Error message. Setting it puts the field in its error state. */
  error?: React.ReactNode
}

/** A labelled input with helper or error text. `className` goes on the wrapper. */
function TextField({
  label,
  helperText,
  error,
  id,
  disabled,
  className,
  "aria-describedby": describedBy,
  ...props
}: TextFieldProps) {
  const generatedId = React.useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const invalid = Boolean(error) && !disabled
  const message = invalid ? error : helperText

  return (
    <div
      data-slot="text-field"
      data-disabled={disabled}
      className={cn("group flex w-full flex-col gap-2", className)}
    >
      <Label htmlFor={inputId}>{label}</Label>
      <div className="relative">
        <Input
          id={inputId}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={cn(describedBy, message && messageId) || undefined}
          className={cn(invalid && "pr-10")}
          {...props}
        />
        {invalid && (
          <CircleAlertIcon
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-3 my-auto size-(--mz-size-icon) text-destructive"
          />
        )}
      </div>
      {message && (
        <p
          id={messageId}
          className={cn(
            "text-sm text-muted-foreground",
            invalid && "text-destructive",
            disabled && "text-disabled-foreground"
          )}
        >
          {message}
        </p>
      )}
    </div>
  )
}

export { TextField }
