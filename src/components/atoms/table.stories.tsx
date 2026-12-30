import { expect, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { purchaseOrders } from '@/prototype/purchase-orders'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table'

// The bare table parts. For purchase orders with sorting, selection and paging, use the
// DataTable organism. Kalka Density = Default or Dense.
const meta = preview.meta({
  title: 'Atoms/Table',
  component: Table,
  tags: ['autodocs'],
  args: { 'aria-label': 'Purchase orders' },
  argTypes: { density: { control: 'inline-radio', options: ['default', 'dense'] } },
  render: (args) => (
    <div className="rounded-md bg-card">
      <Table {...args}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">PO number</TableHead>
            <TableHead scope="col">Vendor</TableHead>
            <TableHead scope="col">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchaseOrders.slice(0, 4).map((order, index) => (
            <TableRow key={order.id} data-state={index === 1 ? 'selected' : undefined}>
              <TableCell className="font-semibold">{order.number}</TableCell>
              <TableCell>{order.vendor}</TableCell>
              <TableCell className="text-right tabular-nums">{order.amount.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
})

/** 44 px header, 52 px rows; the second row is selected. */
export const Default = meta.story()

export const RowHover = meta.story({ parameters: { pseudo: { hover: ['tbody tr:nth-child(1)'] } } })

/** 36 px header and rows, 12 px cell padding. */
export const Dense = meta.story({ args: { density: 'dense' } })

export const Dark = meta.story({ globals: { theme: 'dark' } })

/**
 * When the table is wider than its box, the box scrolls sideways and takes keyboard focus, so the
 * arrow keys can scroll it. Screen readers hear it as "Purchase orders, scrolls sideways".
 */
export const Scrolls = meta.story({
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const box = await within(canvasElement).findByRole('region', { name: 'Purchase orders, scrolls sideways' })
    await userEvent.tab()
    await expect(box).toHaveFocus()
  },
})

/** The focus ring sits inside the box, so nothing around the table cuts it off. */
export const ScrollsFocused = meta.story({
  decorators: Scrolls.input.decorators,
  parameters: { pseudo: { focusVisible: ['[data-slot=table-container]'] } },
})

export const ScrollsFocusedDark = meta.story({
  decorators: Scrolls.input.decorators,
  parameters: ScrollsFocused.input.parameters,
  globals: { theme: 'dark' },
})

/** A table that fits its box adds no extra Tab stop. */
export const Fits = meta.story({
  decorators: [
    (Story) => (
      <div className="w-160">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-slot=table-container]')
    await waitFor(() => expect(box).not.toHaveAttribute('tabindex'))
    await expect(within(canvasElement).queryByRole('region')).toBeNull()
  },
})
