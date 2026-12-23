import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
  PaginationRange,
} from './pagination'

// Rows per page on the left; the range, Previous and Next on the right. Kalka draws no page
// numbers. The DataTable organism wires it to its rows.
const meta = preview.meta({
  title: 'Atoms/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { onPrevious: fn(), onNext: fn(), onPageSizeChange: fn() } as never,
  render: (args: Record<string, never>) => {
    const { first, size, ...rest } = args as { first?: boolean; size?: 'sm' } & Record<string, () => void>
    return (
      <div className="w-260 rounded-md bg-card">
        <Pagination>
          <PaginationPageSize value={10} onValueChange={rest.onPageSizeChange} />
          <PaginationContent>
            <PaginationItem>
              <PaginationRange from={first ? 1 : 11} to={first ? 10 : 20} total={30} />
            </PaginationItem>
            <PaginationItem>
              <PaginationPrevious size={size} disabled={first} onClick={rest.onPrevious} />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext size={size} onClick={rest.onNext} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    )
  },
})

/** On the first page Previous is disabled. */
export const FirstPage = meta.story({ args: { first: true } as never })

export const MiddlePage = meta.story({
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Next' }))
    await expect((args as unknown as { onNext: () => void }).onNext).toHaveBeenCalled()
  },
})

/** Small buttons, for dense tables. */
export const Small = meta.story({ args: { size: 'sm' } as never })

export const Dark = meta.story({ globals: { theme: 'dark' } })
