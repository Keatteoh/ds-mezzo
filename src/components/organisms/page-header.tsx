import * as React from "react"
import { cn } from "cn"
import { ArrowLeft, MoreHorizontal } from "lucide-react"
import type { VariantProps } from "class-variance-authority"

import { Badge, type badgeVariants } from "@/components/atoms/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/atoms/breadcrumb"
import { Button } from "@/components/atoms/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/atoms/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/atoms/tooltip"

// From the Kalka PageHeader frames (Components page): on bg/canvas, 24 px padding (16 px narrow).
// Breadcrumbs, then the title row (24/32 semibold, padded to the 44 px button height so one line
// centres with the actions), an optional status Badge after the title's last word, a 14/20
// description in text/secondary, and the actions: Secondary buttons, the Primary button, then a
// Tertiary More actions button. Below 672 px of its own width (a container query, so a narrow
// panel behaves like a phone) the breadcrumbs collapse to a back link to the parent page, the
// actions move under the heading with the primary filling the row, and the secondary actions move
// into the More actions menu.

/** 42rem: below this width the header uses its narrow layout. Matches `@2xl/page-header`. */
const NARROW_BELOW_REM = 42

type PageHeaderCrumb = {
  label: string
  href: string
}

type PageHeaderAction = {
  label: string
  onSelect: () => void
  /** A Lucide (or any SVG) icon component, shown in the menu. Secondary buttons show only the label. */
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>
  /** Red text in the menu. A separator comes before the first destructive item. */
  destructive?: boolean
  disabled?: boolean
}

type PageHeaderPrimaryAction = Omit<PageHeaderAction, "destructive"> & {
  /** The action is running: the button shows a spinner and ignores clicks until it is false. */
  loading?: boolean
}

type PageHeaderStatus = {
  label: string
  /** The Badge tone. */
  variant?: VariantProps<typeof badgeVariants>["variant"]
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>
}

type PageHeaderProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** The page's name, rendered as its only h1. Also the last breadcrumb. */
  title: string
  /** The pages above this one, top level first. The current page (the title) is added at the end. */
  breadcrumbs?: PageHeaderCrumb[]
  /** A status Badge that follows the title's last word. */
  status?: PageHeaderStatus
  /** One line or two about the page, in text/secondary. */
  description?: React.ReactNode
  /** The page's main action, as a Primary button. At most one. */
  primaryAction?: PageHeaderPrimaryAction
  /** Secondary buttons before the primary. On narrow screens they move into the More actions menu. */
  secondaryActions?: PageHeaderAction[]
  /** Actions that always live in the More actions menu, such as Duplicate or Delete. */
  overflowActions?: PageHeaderAction[]
  /**
   * Show the More actions button. Turn it off for pages with no menu: `overflowActions` are then
   * ignored, and on narrow screens the secondary actions stay visible as buttons.
   */
  showOverflow?: boolean
  /** The More actions button's accessible name. */
  overflowLabel?: string
}

function PageHeader({
  title,
  breadcrumbs = [],
  status,
  description,
  primaryAction,
  secondaryActions = [],
  overflowActions = [],
  showOverflow = true,
  overflowLabel = "More actions",
  className,
  ...props
}: PageHeaderProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const narrow = useNarrow(rootRef)
  const parent = breadcrumbs.at(-1)

  // On narrow screens the secondary actions join the menu, ahead of the menu's own actions.
  const menuActions = showOverflow ? (narrow ? [...secondaryActions, ...overflowActions] : overflowActions) : []
  const hasMenuOnNarrow = showOverflow && secondaryActions.length + overflowActions.length > 0
  const hasMenuOnWide = showOverflow && overflowActions.length > 0
  const hasActions = Boolean(primaryAction) || secondaryActions.length > 0 || hasMenuOnNarrow

  return (
    <div
      ref={rootRef}
      data-slot="page-header"
      className={cn("@container/page-header bg-background text-foreground", className)}
      {...props}
    >
      <div className="flex flex-col gap-3 p-4 @2xl/page-header:p-6">
        {breadcrumbs.length > 0 && (
          // Flex, so the back link's negative margins aren't padded back out by a 24 px line box.
          <Breadcrumb className="flex">
            <BreadcrumbList className="hidden @2xl/page-header:flex">
              {breadcrumbs.map((crumb) => (
                <React.Fragment key={crumb.href}>
                  <BreadcrumbItem>
                    <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </React.Fragment>
              ))}
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
            {/* Narrow: the trail collapses to its last link, the page above this one. The 44 px touch
                target overlaps the padding (-12 px margins), so it takes 20 px of layout, as in Kalka. */}
            <a
              href={parent!.href}
              data-slot="page-header-back"
              className="-my-3 inline-flex h-(--mz-size-control-md) items-center gap-(--mz-space-4) self-start rounded-sm text-sm leading-5 font-medium text-primary-text underline-offset-4 hover:text-primary-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring @2xl/page-header:hidden"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              <span className="sr-only">Back to </span>
              {parent!.label}
            </a>
          </Breadcrumb>
        )}

        <div className="flex flex-col gap-4 @2xl/page-header:flex-row @2xl/page-header:items-start @2xl/page-header:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-(--mz-space-4)">
            <PageTitle title={title} status={status} />
            {description && <p className="text-sm leading-5 text-muted-foreground">{description}</p>}
          </div>

          {hasActions && (
            <div
              data-slot="page-header-actions"
              className="flex flex-wrap items-center gap-3 @2xl/page-header:shrink-0 @2xl/page-header:flex-nowrap"
            >
              {secondaryActions.map((action) => (
                <Button
                  key={action.label}
                  variant="secondary"
                  disabled={action.disabled}
                  onClick={action.onSelect}
                  className={
                    showOverflow
                      ? "hidden @2xl/page-header:inline-flex"
                      : "flex-1 @2xl/page-header:flex-none"
                  }
                >
                  {action.label}
                </Button>
              ))}
              {primaryAction && (
                <Button
                  disabled={primaryAction.disabled}
                  loading={primaryAction.loading}
                  iconLeft={primaryAction.icon && <primaryAction.icon aria-hidden="true" />}
                  onClick={primaryAction.onSelect}
                  className="flex-1 @2xl/page-header:flex-none"
                >
                  {primaryAction.label}
                </Button>
              )}
              {hasMenuOnNarrow && (
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="tertiary"
                      size="icon"
                      aria-label={overflowLabel}
                      className={cn("shrink-0", !hasMenuOnWide && "@2xl/page-header:hidden")}
                    >
                      <MoreHorizontal aria-hidden="true" className="size-(--mz-size-icon)" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" density="dense">
                    {menuActions.map((action, index) => (
                      <React.Fragment key={action.label}>
                        {action.destructive && index > 0 && !menuActions[index - 1].destructive && (
                          <DropdownMenuSeparator />
                        )}
                        <DropdownMenuItem
                          variant={action.destructive ? "destructive" : "default"}
                          disabled={action.disabled}
                          onSelect={action.onSelect}
                        >
                          {action.icon && <action.icon aria-hidden="true" />}
                          {action.label}
                        </DropdownMenuItem>
                      </React.Fragment>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * The h1 and the status badge. The title wraps to two lines with the badge after its last word;
 * longer titles stop at two lines with an ellipsis, show the full title in a tooltip on hover or
 * focus, and keep the badge beside them.
 */
function PageTitle({ title, status }: { title: string; status?: PageHeaderStatus }) {
  const probeRef = React.useRef<HTMLDivElement>(null)
  const [truncated, setTruncated] = React.useState(false)

  React.useLayoutEffect(() => {
    const probe = probeRef.current
    if (!probe) return
    // The probe lays the title out in full at the same width; more than two lines means truncate.
    const update = () => {
      const lineHeight = parseFloat(getComputedStyle(probe).lineHeight) || 32
      setTruncated(probe.getBoundingClientRect().height > lineHeight * 2 + 1)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(probe)
    return () => observer.disconnect()
  }, [title, status])

  const badge = status && (
    <Badge variant={status.variant ?? "neutral"} data-slot="page-header-status">
      {status.icon && <status.icon aria-hidden="true" />}
      {status.label}
    </Badge>
  )
  const text = "text-2xl leading-8 font-semibold text-foreground"

  return (
    // 6 px above and below: the 32 px line becomes 44 px, the height of the action buttons.
    <div className="relative py-1.5">
      <div ref={probeRef} aria-hidden="true" inert className={cn("invisible absolute inset-x-0 top-1.5", text)}>
        <InlineTitle title={title} badge={badge} />
      </div>

      {truncated ? (
        <div className="flex items-start gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              {/* Focusable only while cut short, so keyboard users can read the rest. */}
              <h1
                tabIndex={0}
                className={cn(
                  "line-clamp-2 min-w-0 flex-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  text
                )}
              >
                {title}
              </h1>
            </TooltipTrigger>
            <TooltipContent side="bottom" align="start">
              {title}
            </TooltipContent>
          </Tooltip>
          {badge && <span className="mt-1 shrink-0">{badge}</span>}
        </div>
      ) : (
        <div className={text}>
          <InlineTitle title={title} badge={badge} as="h1" />
        </div>
      )}
    </div>
  )
}

/** The title with the badge glued to its last word: a word joiner stops the badge wrapping alone. */
function InlineTitle({
  title,
  badge,
  as: Title = "span",
}: {
  title: string
  badge: React.ReactNode
  as?: "h1" | "span"
}) {
  return (
    <>
      <Title className="inline">{title}</Title>
      {badge && (
        <span className="whitespace-nowrap">
          {"\u2060"}
          <span className="ml-3 inline-flex align-[3px]">{badge}</span>
        </span>
      )}
    </>
  )
}

/** Whether the header is narrower than its breakpoint, for what goes into the menu. */
function useNarrow(ref: React.RefObject<HTMLElement | null>) {
  const [narrow, setNarrow] = React.useState(false)
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      setNarrow(element.clientWidth < NARROW_BELOW_REM * rem)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return narrow
}

export { PageHeader }
export type { PageHeaderAction, PageHeaderCrumb, PageHeaderPrimaryAction, PageHeaderProps, PageHeaderStatus }
