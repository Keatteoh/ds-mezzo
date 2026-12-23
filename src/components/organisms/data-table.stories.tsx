import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { purchaseOrders } from '@/prototype/purchase-orders'
import { DataTable } from './data-table'

// Docs live in data-table.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/DataTable',
  component: DataTable,
  args: { rows: purchaseOrders.slice(0, 10), onRetry: fn() },
  decorators: [
    (Story) => (
      <div className="bg-background p-6">
        <Story />
      </div>
    ),
  ],
})

/** Ten orders, newest first. */
export const Default = meta.story()

/** Pointer over a row: the row turns bg/canvas. */
export const RowHover = meta.story({
  parameters: { pseudo: { hover: ['tbody tr:nth-child(2)'] } },
})

/** No orders yet, with the button that makes one. */
export const Empty = meta.story({
  args: { rows: [], emptyAction: { label: 'New purchase order', onClick: fn() } },
})

/** Loading: skeleton rows at the real 52 px height, one per row on the page. */
export const Loading = meta.story({ args: { loading: true } })

/** The rows couldn't be loaded. */
export const ErrorState = meta.story({ name: 'Error', args: { error: true } })

export const Dark = meta.story({ globals: { theme: 'dark' } })

/** Try again calls onRetry. */
export const Retries = meta.story({
  args: { error: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent("Couldn't load purchase orders")
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledTimes(1)
  },
})
