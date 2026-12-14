import * as React from "react"
import { cn } from "cn"

import { Label } from "@/components/atoms/label"
import { Textarea } from "@/components/atoms/textarea"

type TextareaFieldProps = Omit<React.ComponentProps<"textarea">, "aria-invalid"> & {
  label: React.ReactNode
  /** Guidance below the field. Replaced by `error` when there is one. */
  helperText?: React.ReactNode
  /** Error message. Setting it puts the field in its error state. */
  error?: React.ReactNode
}

/**
 * A labelled textarea with helper or error text. Setting `maxLength` shows a character
 * count. `className` goes on the wrapper.
 */
function TextareaField({
  label,
  helperText,
  error,
  id,
  disabled,
  className,
  value,
  defaultValue,
  maxLength,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: TextareaFieldProps) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId
  const messageId = `${fieldId}-message`
  const countId = `${fieldId}-count`
  const invalid = Boolean(error) && !disabled
  const message = invalid ? error : helperText
  const hasCount = maxLength !== undefined

  const [typedLength, setTypedLength] = React.useState(String(defaultValue ?? "").length)
  const length = value === undefined ? typedLength : String(value).length

  return (
    <div
      data-slot="textarea-field"
      data-disabled={disabled}
      className={cn("group flex w-full flex-col gap-2", className)}
    >
      <Label htmlFor={fieldId}>{label}</Label>
      <Textarea
        id={fieldId}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={(event) => {
          setTypedLength(event.target.value.length)
          onChange?.(event)
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={cn(describedBy, message && messageId, hasCount && countId) || undefined}
        {...props}
      />
      {(message || hasCount) && (
        <div
          className={cn(
            "flex justify-between gap-4 text-sm text-muted-foreground",
            disabled && "text-disabled-foreground"
          )}
        >
          {message && (
            <p id={messageId} className={cn(invalid && "text-destructive")}>
              {message}
            </p>
          )}
          {hasCount && (
            <p id={countId} className="ml-auto shrink-0 tabular-nums">
              {length} / {maxLength}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export { TextareaField }
