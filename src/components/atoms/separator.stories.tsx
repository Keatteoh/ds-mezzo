import { expect, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { purchaseOrderSummary } from '@/prototype/purchase-order'
import { Separator } from './separator'

// A separator is a 1 px border/default line, never focusable, so it has no interactive states
// and no pseudo-state stories. Kalka Orientation = Horizontal or Vertical.
const meta = preview.meta({
  title: 'Atoms/Separator',
  component: Separator,
  tags: ['autodocs'],
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
})

const { heading, details, meta: facts } = purchaseOrderSummary

/** Between two blocks of content. Decorative by default, so screen readers skip it. */
export const Horizontal = meta.story({
  render: (args) => (
    <div className="flex w-80 flex-col gap-4 rounded-lg bg-card p-6">
      <p className="text-base font-semibold">{heading}</p>
      <Separator {...args} />
      <p className="text-sm text-muted-foreground">{details}</p>
    </div>
  ),
})

/** Between items in a row. It stretches to the row's height. */
export const Vertical = meta.story({
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className="flex items-center gap-4 rounded-lg bg-card px-6 py-4 text-sm text-muted-foreground">
      {facts.map((fact, i) => (
        <div key={fact} className="contents">
          {i > 0 && <Separator {...args} />}
          <span>{fact}</span>
        </div>
      ))}
    </div>
  ),
})

/** `decorative={false}` when the line divides content in meaning: it's announced as a separator. */
export const Semantic = meta.story({
  args: { decorative: false },
  render: Horizontal.input.render,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('separator')).toBeInTheDocument()
  },
})
