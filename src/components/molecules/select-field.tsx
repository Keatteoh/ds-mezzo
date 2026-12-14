import * as React from "react"
import { cn } from "cn"

import { Label } from "@/components/atoms/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/atoms/select"

type SelectFieldProps = Omit<React.ComponentProps<typeof Select>, "children"> & {
  label: React.ReactNode
  options: { value: string; label: string; disabled?: boolean }[]
  /** Shown while nothing is selected. */
  placeholder?: string
  /** Guidance below the field. Replaced by `error` when there is one. */
  helperText?: React.ReactNode
  /** Error message. Setting it puts the field in its error state. */
  error?: React.ReactNode
  id?: string
  className?: string
}

/** A labelled select with helper or error text. `className` goes on the wrapper. */
function SelectField({
  label,
  options,
  placeholder,
  helperText,
  error,
  id,
  disabled,
  className,
  ...props
}: SelectFieldProps) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const messageId = `${fieldId}-message`
  const invalid = Boolean(error) && !disabled
  const message = invalid ? error : helperText

  return (
    <div
      data-slot="select-field"
      data-disabled={disabled}
      className={cn("group flex w-full flex-col gap-2", className)}
    >
      <Label htmlFor={fieldId}>{label}</Label>
      <Select disabled={disabled} {...props}>
        <SelectTrigger
          id={fieldId}
          aria-invalid={invalid || undefined}
          aria-describedby={message ? messageId : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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

export { SelectField }
