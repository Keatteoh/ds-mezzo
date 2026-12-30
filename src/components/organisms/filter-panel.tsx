"use client"

import * as React from "react"
import { cn } from "cn"
import { ListFilterIcon } from "lucide-react"

import { Button } from "@/components/atoms/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/atoms/popover"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/atoms/sheet"
import { CheckboxField } from "@/components/molecules/checkbox-field"
import { SelectField } from "@/components/molecules/select-field"
import { TextField } from "@/components/molecules/text-field"
import { countFilters, type FilterPanelOption, type FilterPanelValue } from "./filter-panel-value"

// From the Kalka Filter trigger (Default, Active, Open) and FilterPanel (Desktop, Mobile) frames
// (Components page).
// - Trigger: the Secondary button with a 20 px list-filter icon, "Filters" and, once filters are
//   applied, a 20 px count pill on primary/default (12/16 semibold, text/on-primary), 8 px apart and
//   16 px in. While the panel is open it takes the pressed colours on primary/subtle.
// - Icon trigger (Kalka ListView / Phone): a 44 px Secondary icon button, with the count as a 20 px
//   pill over its top right corner.
// - Panel: a 52 px header with the title over a border/default line, then the body (16 px padding,
//   24 px between groups): Status checkboxes, the Vendor select and a Min and Max amount pair 12 px
//   apart. The footer (border/default line above, 12 x 16 px padding) puts Reset (Tertiary) before
//   Apply (Primary).
// - Desktop: a 360 px Popover under the trigger, statuses in one column, buttons on the right, no
//   close button (Escape or a click outside closes it).
// - Mobile (under 640 px): a bottom Sheet over the scrim with a Close button, statuses in two
//   columns and Apply filling the rest of the footer.


type FilterPanelLabels = {
  trigger: string
  /** Read after the count by screen readers: "Filters 2 applied". */
  applied: string
  title: string
  status: string
  vendor: string
  anyVendor: string
  minAmount: string
  maxAmount: string
  /** Shown under Max when it is less than Min. */
  rangeError: string
  /** Shown under a field that isn't a number. */
  amountError: string
  reset: string
  apply: string
  close: string
}

const defaultLabels: FilterPanelLabels = {
  trigger: "Filters",
  applied: "applied",
  title: "Filters",
  status: "Status",
  vendor: "Vendor",
  anyVendor: "Any vendor",
  minAmount: "Min amount",
  maxAmount: "Max amount",
  rangeError: "Enter an amount at least as large as the min amount.",
  amountError: "Enter a number, such as 1,000.",
  reset: "Reset",
  apply: "Apply",
  close: "Close filters",
}

const defaultFormatAmount = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount)

/** "" is no bound; anything else keeps its digits and decimal point. NaN means not a number. */
function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[^\d.]/g, "")
  if (text.trim() === "") return null
  if (cleaned === "" || cleaned.split(".").length > 2) return Number.NaN
  return Number(cleaned)
}

const ANY_VENDOR = "__any"

type Layout = "auto" | "popover" | "sheet"

const narrowQuery = "(max-width: 639px)"
const subscribeToWidth = (onChange: () => void) => {
  const query = window.matchMedia(narrowQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
function useIsNarrow() {
  return React.useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(narrowQuery).matches,
    () => false
  )
}

type FilterPanelProps = {
  /** The applied filters. Controlled: update them in `onApply`. */
  value: FilterPanelValue
  /** Called with the panel's filters when Apply is pressed. The panel then closes. */
  onApply: (value: FilterPanelValue) => void
  statusOptions: FilterPanelOption[]
  vendorOptions: FilterPanelOption[]
  /** Whether the panel is open. Leave it out to let the trigger open and close it. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * `popover` under the trigger, `sheet` from the bottom of the screen, or `auto`: a sheet when the
   * window is under 640 px wide, otherwise a popover.
   */
  layout?: Layout
  /**
   * `label` shows the icon and "Filters"; `icon` only the icon, with the same accessible name;
   * `auto` is the icon whenever the panel is a sheet.
   */
  trigger?: "auto" | "label" | "icon"
  /** Formats amounts in the Min and Max fields. Defaults to US dollars. */
  formatAmount?: (amount: number) => string
  labels?: Partial<FilterPanelLabels>
  /** Where to render the panel. Defaults to `document.body`; stories pass a framed box. */
  container?: HTMLElement | null
  /** Classes for the trigger. */
  className?: string
  /** The trigger, for focusing it from outside. */
  triggerRef?: React.Ref<HTMLButtonElement>
}

/**
 * The Filters trigger with its count, and the panel it opens. The panel edits a copy of `value`;
 * nothing changes for the app until Apply.
 */
function FilterPanel({
  value,
  onApply,
  statusOptions,
  vendorOptions,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  layout = "auto",
  trigger: triggerStyle = "label",
  formatAmount = defaultFormatAmount,
  labels: labelOverrides,
  container,
  className,
  triggerRef,
}: FilterPanelProps) {
  const labels = { ...defaultLabels, ...labelOverrides }
  const narrow = useIsNarrow()
  const asSheet = layout === "sheet" || (layout === "auto" && narrow)

  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const open = openProp ?? ownOpen
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOwnOpen(next)
    onOpenChange?.(next)
  }

  const count = countFilters(value)
  const iconOnly = triggerStyle === "icon" || (triggerStyle === "auto" && asSheet)

  const trigger = (
    <Button
      ref={triggerRef}
      variant="secondary"
      size={iconOnly ? "icon" : "default"}
      iconLeft={<ListFilterIcon aria-hidden="true" />}
      className={cn(
        iconOnly ? "relative" : "gap-2 px-4",
        "aria-expanded:border-primary-pressed aria-expanded:text-primary-pressed",
        className
      )}
    >
      {iconOnly ? <span className="sr-only">{labels.trigger}</span> : labels.trigger}
      {/* Screen readers hear "Filters 2 applied". */}
      {count > 0 && (
        <span
          data-slot="filter-count"
          className={cn(
            "grid h-5 place-items-center rounded-full bg-primary text-xs leading-4 font-semibold text-primary-foreground transition-colors duration-(--mz-duration-fast) ease-(--mz-easing-standard) group-aria-expanded/button:bg-primary-pressed motion-reduce:transition-none",
            // 8 px outside the button, plus its 1 px border.
            iconOnly ? "absolute -top-2.25 -right-2.25 min-w-5 px-1" : "min-w-8 px-1.5"
          )}
        >
          {count}
        </span>
      )}
      {count > 0 && <span className="sr-only">{labels.applied}</span>}
    </Button>
  )

  const form = (
    <FilterForm
      key={open ? "open" : "closed"}
      value={value}
      statusOptions={statusOptions}
      vendorOptions={vendorOptions}
      labels={labels}
      formatAmount={formatAmount}
      asSheet={asSheet}
      onApply={(next) => {
        onApply(next)
        setOpen(false)
      }}
    />
  )

  if (asSheet) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent container={container} aria-describedby={undefined}>
          <SheetHeader closeLabel={labels.close}>
            <SheetTitle>{labels.title}</SheetTitle>
          </SheetHeader>
          {form}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent container={container} aria-label={labels.title} className="flex w-90 flex-col">
        <div className="flex h-13 shrink-0 items-center border-b border-border px-4">
          <h2 className="text-base font-semibold text-foreground">{labels.title}</h2>
        </div>
        {form}
      </PopoverContent>
    </Popover>
  )
}

type Draft = { statuses: string[]; vendor: string | null; min: string; max: string }

type FilterFormProps = {
  value: FilterPanelValue
  statusOptions: FilterPanelOption[]
  vendorOptions: FilterPanelOption[]
  labels: FilterPanelLabels
  formatAmount: (amount: number) => string
  asSheet: boolean
  onApply: (value: FilterPanelValue) => void
}

/** The body and footer. Mounted fresh each time the panel opens, so it starts from `value`. */
function FilterForm({ value, statusOptions, vendorOptions, labels, formatAmount, asSheet, onApply }: FilterFormProps) {
  const toText = (amount: number | null) => (amount === null ? "" : formatAmount(amount))
  const [draft, setDraft] = React.useState<Draft>(() => ({
    statuses: value.statuses,
    vendor: value.vendor,
    min: toText(value.minAmount),
    max: toText(value.maxAmount),
  }))
  // Errors show once Apply has been tried, then follow each change.
  const [checked, setChecked] = React.useState(false)
  const minRef = React.useRef<HTMLInputElement>(null)
  const maxRef = React.useRef<HTMLInputElement>(null)

  const min = parseAmount(draft.min)
  const max = parseAmount(draft.max)
  const minError = min !== null && Number.isNaN(min) ? labels.amountError : undefined
  const maxError =
    max !== null && Number.isNaN(max)
      ? labels.amountError
      : min !== null && max !== null && !minError && max < min
        ? labels.rangeError
        : undefined

  const update = (patch: Partial<Draft>) => setDraft((previous) => ({ ...previous, ...patch }))
  const reformat = (key: "min" | "max") => {
    const amount = parseAmount(draft[key])
    if (amount !== null && !Number.isNaN(amount)) update({ [key]: formatAmount(amount) })
  }

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (minError || maxError) {
          setChecked(true)
          ;(minError ? minRef : maxRef).current?.focus()
          return
        }
        onApply({
          // In the order the options are listed, whatever order they were ticked in.
          statuses: statusOptions.map((option) => option.value).filter((status) => draft.statuses.includes(status)),
          vendor: draft.vendor,
          minAmount: min,
          maxAmount: max,
        })
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-sm font-semibold text-foreground">{labels.status}</legend>
          <div className="grid grid-cols-1">
            {statusOptions.map((option) => (
              <CheckboxField
                key={option.value}
                label={option.label}
                checked={draft.statuses.includes(option.value)}
                onCheckedChange={(isChecked) =>
                  update({
                    statuses:
                      isChecked === true
                        ? [...draft.statuses, option.value]
                        : draft.statuses.filter((status) => status !== option.value),
                  })
                }
              />
            ))}
          </div>
        </fieldset>
        <SelectField
          label={labels.vendor}
          options={[{ value: ANY_VENDOR, label: labels.anyVendor }, ...vendorOptions]}
          value={draft.vendor ?? ANY_VENDOR}
          onValueChange={(vendor) => update({ vendor: vendor === ANY_VENDOR ? null : vendor })}
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <TextField
            ref={minRef}
            label={labels.minAmount}
            inputMode="decimal"
            autoComplete="off"
            value={draft.min}
            onChange={(event) => update({ min: event.target.value })}
            onBlur={() => reformat("min")}
            error={checked ? minError : undefined}
          />
          <TextField
            ref={maxRef}
            label={labels.maxAmount}
            inputMode="decimal"
            autoComplete="off"
            value={draft.max}
            onChange={(event) => update({ max: event.target.value })}
            onBlur={() => reformat("max")}
            error={checked ? maxError : undefined}
          />
        </div>
      </div>
      <FormFooter asSheet={asSheet}>
        <Button
          type="button"
          variant="tertiary"
          onClick={() => {
            setDraft({ statuses: [], vendor: null, min: "", max: "" })
            setChecked(false)
          }}
        >
          {labels.reset}
        </Button>
        <Button type="submit" className={cn(asSheet && "flex-1")}>
          {labels.apply}
        </Button>
      </FormFooter>
    </form>
  )
}

function FormFooter({ asSheet, children }: { asSheet: boolean; children: React.ReactNode }) {
  if (asSheet) return <SheetFooter>{children}</SheetFooter>
  return (
    <div className="flex shrink-0 items-center justify-end gap-3 border-t border-border px-4 py-3">{children}</div>
  )
}

export { FilterPanel }
export type { FilterPanelLabels, FilterPanelProps }
