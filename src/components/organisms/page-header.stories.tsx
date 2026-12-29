import type * as React from 'react'
import { Check, Pencil, Trash2 } from 'lucide-react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { TooltipProvider } from '@/components/atoms/tooltip'
import {
  longPurchaseOrderTitle,
  purchaseOrderDetailHeader as detail,
  purchaseOrdersListHeader as list,
  veryLongPurchaseOrderTitle,
} from '@/prototype/page-headers'
import { PageHeader, type PageHeaderProps } from './page-header'

/** The detail page's props, as in the Kalka PageHeader / Detail frame. */
const detailArgs = (): PageHeaderProps => ({
  title: detail.title,
  breadcrumbs: detail.breadcrumbs,
  status: { label: detail.status, variant: 'success', icon: Check },
  description: detail.description,
  primaryAction: { label: detail.primaryLabel, onSelect: fn() },
  secondaryActions: [{ label: detail.secondaryLabels.edit, icon: Pencil, onSelect: fn() }],
  overflowActions: [{ label: detail.overflowLabels.delete, icon: Trash2, destructive: true, onSelect: fn() }],
})

// Docs live in page-header.mdx (usage, layout, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/PageHeader',
  component: PageHeader,
  render: (args: PageHeaderProps) => <PageHeader {...args} />,
  args: {
    title: list.title,
    breadcrumbs: list.breadcrumbs,
    description: list.description,
    primaryAction: { label: list.primaryLabel, onSelect: fn() },
  },
  argTypes: {
    // Code, not settings: listed in the docs table without an editor.
    breadcrumbs: { control: false },
    status: { control: false },
    primaryAction: { control: false },
    secondaryActions: { control: false },
    overflowActions: { control: false },
    description: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
})

/**
 * 1040 px wide, the width of the Kalka desktop frames. Fixed, so the desktop layout and its tests
 * hold in a narrow window too: the canvas scrolls instead.
 */
const wide = (Story: () => React.ReactNode) => (
  <div className="w-[1040px]">
    <Story />
  </div>
)

/**
 * 375 px wide, the width of the Kalka Mobile frames. The layout follows the header's own width,
 * not the window's.
 */
const narrow = (Story: () => React.ReactNode) => (
  <div className="w-full max-w-[375px]">
    <Story />
  </div>
)

const header = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('[data-slot="page-header"]')!

// The Kalka frames.

/** Kalka PageHeader / List: breadcrumbs, title, description and one primary action. */
export const List = meta.story({ decorators: [wide] })

/** Kalka PageHeader / Detail: a status badge, a secondary action and the More actions menu. */
export const Detail = meta.story({ args: detailArgs(), decorators: [wide] })

/** Kalka PageHeader / Long title: two lines, with the badge after the last word. */
export const LongTitle = meta.story({
  args: { ...detailArgs(), title: longPurchaseOrderTitle },
  decorators: [wide],
  play: async ({ canvasElement }) => {
    const title = within(canvasElement).getByRole('heading', { level: 1 })
    // Two full lines, not cut short: no tooltip, not focusable.
    await expect(title).toHaveTextContent(longPurchaseOrderTitle)
    await expect(title).not.toHaveAttribute('tabindex')
    await expect(title.getBoundingClientRect().height).toBeGreaterThan(32)
  },
})

/** Kalka PageHeader / Mobile: a back link, actions under the heading, Edit in the menu. */
export const Mobile = meta.story({
  args: detailArgs(),
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Back to Purchase orders' })).toHaveAttribute(
      'href',
      '#purchase-orders'
    )
    await expect(canvas.queryByRole('button', { name: 'Edit' })).toBeNull()
    await expect(canvas.getByRole('button', { name: 'More actions' })).toBeVisible()
  },
})

/** Kalka PageHeader / Mobile overflow open: Edit, a separator, then Delete. */
export const MobileOverflowOpen = meta.story({
  args: detailArgs(),
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'More actions' }))
    const menu = await within(document.body).findByRole('menu')
    const items = within(menu).getAllByRole('menuitem')
    await expect(items.map((item) => item.textContent)).toEqual(['Edit', 'Delete'])
    await expect(within(menu).getByRole('separator')).toBeInTheDocument()
  },
})

// Other states.

/** Without the More actions button: on narrow screens Edit stays a button. */
export const WithoutOverflow = meta.story({
  args: { ...detailArgs(), showOverflow: false },
  decorators: [wide],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('button', { name: 'More actions' })).toBeNull()
  },
})

export const MobileWithoutOverflow = meta.story({
  args: { ...detailArgs(), showOverflow: false },
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Edit' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'More actions' })).toBeNull()
  },
})

/** Longer than two lines: cut short with an ellipsis, the full title in a tooltip. */
export const TruncatedTitle = meta.story({
  args: { ...detailArgs(), title: veryLongPurchaseOrderTitle },
  decorators: [wide],
  play: async ({ canvasElement }) => {
    const title = within(canvasElement).getByRole('heading', { level: 1 })
    await waitFor(() => expect(title).toHaveAttribute('tabindex', '0'))
    // The heading keeps the whole title for screen readers.
    await expect(title).toHaveTextContent(veryLongPurchaseOrderTitle)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(title).toHaveFocus()
    await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(veryLongPurchaseOrderTitle)
  },
})

export const MobileTruncatedTitle = meta.story({
  args: { ...detailArgs(), title: veryLongPurchaseOrderTitle },
  decorators: [narrow],
})

/** Only a title: no breadcrumbs, description or actions. */
export const TitleOnly = meta.story({
  args: { breadcrumbs: [], description: undefined, primaryAction: undefined },
  decorators: [wide],
})

/** The primary action is running. */
export const PrimaryLoading = meta.story({
  args: { ...detailArgs(), primaryAction: { label: detail.primaryLabel, onSelect: fn(), loading: true } },
  decorators: [wide],
})

/** The open menu's trigger takes the Tertiary pressed fill. */
export const OverflowOpen = meta.story({
  args: detailArgs(),
  decorators: [wide],
  play: async ({ canvasElement }) => {
    const more = within(canvasElement).getByRole('button', { name: 'More actions' })
    await userEvent.click(more)
    const menu = await within(document.body).findByRole('menu')
    // Wide: Edit is a button, so the menu holds only Delete.
    await expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Delete'])
    await expect(more).toHaveAttribute('aria-expanded', 'true')
  },
})

export const DetailDark = meta.story({ args: detailArgs(), decorators: [wide], globals: { theme: 'dark' } })

export const MobileDark = meta.story({ args: detailArgs(), decorators: [narrow], globals: { theme: 'dark' } })

export const LongTitleDark = meta.story({ ...LongTitle.input, globals: { theme: 'dark' } })

export const TruncatedTitleDark = meta.story({ args: TruncatedTitle.input.args, decorators: [wide], globals: { theme: 'dark' } })

export const PrimaryLoadingDark = meta.story({ ...PrimaryLoading.input, globals: { theme: 'dark' } })

export const OverflowOpenDark = meta.story({ ...OverflowOpen.input, globals: { theme: 'dark' } })

export const MobileOverflowOpenDark = meta.story({ ...MobileOverflowOpen.input, globals: { theme: 'dark' } })

// Interactions.

/** One h1, and the breadcrumb trail ends at the current page. */
export const Landmarks = meta.story({
  args: detailArgs(),
  decorators: [wide],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const trail = canvas.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(within(trail).getByRole('link', { name: 'Purchase orders' })).toHaveAttribute('href', '#purchase-orders')
    await expect(within(trail).getByText('PO-1042')).toHaveAttribute('aria-current', 'page')
    // The back link is for narrow screens only.
    await expect(within(trail).queryByRole('link', { name: /Back to/ })).toBeNull()
  },
})

/** Tab reaches the crumbs, then the actions in order; the menu opens with Enter and closes with Escape. */
export const KeyboardActions = meta.story({
  args: detailArgs(),
  decorators: [wide],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Procurement' })).toHaveFocus()
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Edit' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.secondaryActions![0].onSelect).toHaveBeenCalledOnce()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(args.primaryAction!.onSelect).toHaveBeenCalledOnce()
    await userEvent.tab()
    const more = canvas.getByRole('button', { name: 'More actions' })
    await expect(more).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const menu = await within(document.body).findByRole('menu')
    await waitFor(() => expect(within(menu).getByRole('menuitem', { name: 'Delete' })).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(more).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{Enter}')
    await expect(args.overflowActions![0].onSelect).toHaveBeenCalledOnce()
  },
})

/** Narrow: Edit is chosen from the menu, and runs the same action as the wide button. */
export const MobileEditFromMenu = meta.story({
  args: detailArgs(),
  decorators: [narrow],
  play: async ({ args, canvasElement }) => {
    await expect(header(canvasElement).getBoundingClientRect().width).toBeLessThanOrEqual(375)
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'More actions' }))
    const menu = await within(document.body).findByRole('menu')
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Edit' }))
    await expect(args.secondaryActions![0].onSelect).toHaveBeenCalledOnce()
  },
})
