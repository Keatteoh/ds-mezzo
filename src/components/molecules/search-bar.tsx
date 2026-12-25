import * as React from "react"
import { cn } from "cn"
import { SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/atoms/button"
import { Input } from "@/components/atoms/input"

// From the Kalka SearchBar frames (Components page): Empty, Filled and Focus. The Input atom with a
// 20 px search icon in text/secondary 12 px from its left edge and 8 px before the text, and, once
// there is text, a 44 px Clear search button (Tertiary icon) at the right end.

type SearchBarProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  /** The search text. SearchBar is controlled: keep this in state and update it in `onChange`. */
  value: string
  /**
   * Called with the new text on every change: each keystroke, paste, the Clear search button and
   * Escape. It isn't debounced; if each search is expensive, debounce it in the app.
   */
  onChange: (value: string) => void
  /** The field's accessible name, read by screen readers. It isn't shown; the placeholder is. */
  label: string
  /** The Clear search button's accessible name. */
  clearLabel?: string
  /** Classes for the wrapper. */
  className?: string
}

/** A search field with a clear button. Escape clears it too. */
function SearchBar({
  value,
  onChange,
  label,
  clearLabel = "Clear search",
  placeholder,
  disabled,
  className,
  onKeyDown,
  ...props
}: SearchBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const hasValue = value.length > 0

  return (
    <div data-slot="search-bar" className={cn("relative w-full", className)}>
      <SearchIcon
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-3 my-auto size-(--mz-size-icon) text-muted-foreground",
          disabled && "text-disabled-foreground"
        )}
      />
      <Input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // Escape clears a filled field and is used up; on an empty field it passes on, so it can
          // still close a dialog or panel around the search.
          if (event.key === "Escape" && hasValue && !event.defaultPrevented) {
            event.preventDefault()
            event.stopPropagation()
            onChange("")
          }
        }}
        className={cn(
          "pl-10 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
          hasValue && "pr-11"
        )}
        {...props}
      />
      {hasValue && !disabled && (
        <Button
          type="button"
          variant="tertiary"
          size="icon"
          aria-label={clearLabel}
          className="absolute inset-y-0 right-0"
          onClick={() => {
            onChange("")
            inputRef.current?.focus()
          }}
        >
          <XIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}

export { SearchBar }
export type { SearchBarProps }
