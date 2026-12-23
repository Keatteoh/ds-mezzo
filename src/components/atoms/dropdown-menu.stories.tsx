import { useState } from 'react'
import { ChevronDown, Copy, Eye, Pencil, Trash2 } from 'lucide-react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { rowActions, sortOptions, statusFilters } from '@/prototype/menus'
import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'

type Density = 'default' | 'dense'
type StoryArgs = {
  density?: Density
  defaultOpen?: boolean
  onAction?: (action: string) => void
  onValueChange?: (value: string) => void
  onCheckedChange?: (values: string[]) => void
}

const body = () => within(document.body)

// Three kinds of menu: actions, single select (radio items, a check on the right) and multi select
// (checkbox items, a box on the left). density="dense" on the content gives 32 px items. Menus are
// non-modal here so the open stories stay readable by assistive tech; docs are in dropdown-menu.mdx.
const meta = preview.meta({
  title: 'Atoms/DropdownMenu',
  component: DropdownMenu,
  args: { density: 'default', defaultOpen: true, onAction: fn(), onValueChange: fn(), onCheckedChange: fn() } as never,
  argTypes: { density: { control: 'inline-radio', options: ['default', 'dense'] } } as never,
  decorators: [
    (Story) => (
      <div className="min-h-80 bg-background p-6">
        <Story />
      </div>
    ),
  ],
})

function Trigger({ label, density }: { label: string; density?: Density }) {
  return (
    <DropdownMenuTrigger asChild>
      <Button variant="secondary" size={density === 'dense' ? 'sm' : 'default'}>
        {label}
        <ChevronDown aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
  )
}

function ActionsMenu({ density, defaultOpen, onAction, disableEdit }: StoryArgs & { disableEdit?: boolean }) {
  return (
    <DropdownMenu modal={false} defaultOpen={defaultOpen}>
      <Trigger label="Actions" density={density} />
      <DropdownMenuContent density={density}>
        <DropdownMenuItem onSelect={() => onAction?.('view')}>
          <Eye aria-hidden="true" />
          {rowActions.view}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={disableEdit} onSelect={() => onAction?.('edit')}>
          <Pencil aria-hidden="true" />
          {rowActions.edit}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAction?.('duplicate')}>
          <Copy aria-hidden="true" />
          {rowActions.duplicate}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => onAction?.('delete')}>
          <Trash2 aria-hidden="true" />
          {rowActions.delete}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SingleSelectMenu({ density, defaultOpen, onValueChange }: StoryArgs) {
  const [value, setValue] = useState<string>(sortOptions[0].value)
  const current = sortOptions.find((option) => option.value === value)!
  return (
    <DropdownMenu modal={false} defaultOpen={defaultOpen}>
      <Trigger label={current.label} density={density} />
      <DropdownMenuContent density={density}>
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            setValue(next)
            onValueChange?.(next)
          }}
        >
          {sortOptions.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function MultiSelectMenu({ density, defaultOpen, onCheckedChange }: StoryArgs) {
  const [checked, setChecked] = useState<string[]>(['In review', 'Overdue'])
  const toggle = (status: string, on: boolean) => {
    const next = on ? [...checked, status] : checked.filter((each) => each !== status)
    setChecked(next)
    onCheckedChange?.(next)
  }
  return (
    <DropdownMenu modal={false} defaultOpen={defaultOpen}>
      <Trigger label={checked.length ? `Status (${checked.length})` : 'Status'} density={density} />
      <DropdownMenuContent density={density}>
        <DropdownMenuLabel>Show statuses</DropdownMenuLabel>
        {statusFilters.map((status) => (
          <DropdownMenuCheckboxItem
            key={status}
            checked={checked.includes(status)}
            onCheckedChange={(on) => toggle(status, on === true)}
            // Keep the menu open so several statuses can be picked in one go.
            onSelect={(event) => event.preventDefault()}
          >
            {status}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// On the docs page every menu starts closed, so open menus don't cover the stories below them.
type Context = { viewMode?: string }
const closedInDocs = (args: StoryArgs, { viewMode }: Context) => ({
  ...args,
  defaultOpen: args.defaultOpen && viewMode !== 'docs',
})
const actions = (args: StoryArgs, context: Context) => <ActionsMenu {...closedInDocs(args, context)} />
const single = (args: StoryArgs, context: Context) => <SingleSelectMenu {...closedInDocs(args, context)} />
const multi = (args: StoryArgs, context: Context) => <MultiSelectMenu {...closedInDocs(args, context)} />

// Actions

/** Actions on one item: 36 px items with a 16 px icon, a separator, then Delete in danger/text. */
export const Actions = meta.story({ render: actions })

/** Dense: 32 px items with 8 px side padding, opened from a small button. */
export const ActionsDense = meta.story({ args: { density: 'dense' } as never, render: actions })

/** The keyboard-highlighted item turns bg/canvas. */
export const ItemHighlighted = meta.story({
  render: actions,
  play: async () => {
    const view = await body().findByRole('menuitem', { name: 'View' })
    view.focus()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(body().getByRole('menuitem', { name: 'Edit' })).toHaveFocus())
  },
})

/** A disabled item is text/disabled and skipped by the arrow keys. */
export const ItemDisabled = meta.story({
  render: (args: StoryArgs, context: Context) => <ActionsMenu {...closedInDocs(args, context)} disableEdit />,
})

/** Closed: just the trigger. */
export const Closed = meta.story({ args: { defaultOpen: false } as never, render: actions })

export const ActionsDark = meta.story({ render: actions, globals: { theme: 'dark' } })

// Single select

/** One choice: a check on the right of the chosen option, in primary/text. */
export const SingleSelect = meta.story({ render: single })

export const SingleSelectDense = meta.story({ args: { density: 'dense' } as never, render: single })

export const SingleSelectDark = meta.story({ render: single, globals: { theme: 'dark' } })

// Multi select

/** Several choices: the Checkbox box on the left of each option; the menu stays open between picks. */
export const MultiSelect = meta.story({ render: multi })

export const MultiSelectDense = meta.story({ args: { density: 'dense' } as never, render: multi })

export const MultiSelectDark = meta.story({ render: multi, globals: { theme: 'dark' } })

// Interactions

/** Enter opens the menu on the first item; arrows move; Enter chooses, closes and returns focus. */
export const ChoosesActionWithKeyboard = meta.story({
  args: { defaultOpen: false } as never,
  render: actions,
  play: async ({ args, canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Actions' })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(body().getByRole('menuitem', { name: 'View' })).toHaveFocus())
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    await expect((args as unknown as StoryArgs).onAction).toHaveBeenCalledWith('duplicate')
    await waitFor(() => expect(trigger).toHaveFocus())
    await expect(body().queryByRole('menu')).toBeNull()
  },
})

/** Choosing a sort option checks it, unchecks the old one, closes the menu and relabels the trigger. */
export const SelectsOne = meta.story({
  args: { defaultOpen: false } as never,
  render: single,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Newest first' }))
    const oldest = await body().findByRole('menuitemradio', { name: 'Oldest first' })
    await expect(body().getByRole('menuitemradio', { name: 'Newest first' })).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(oldest)
    await expect((args as unknown as StoryArgs).onValueChange).toHaveBeenCalledWith('oldest')
    await waitFor(() => expect(body().queryByRole('menu')).toBeNull())
    await userEvent.click(canvas.getByRole('button', { name: 'Oldest first' }))
    await expect(await body().findByRole('menuitemradio', { name: 'Oldest first' })).toHaveAttribute('aria-checked', 'true')
    await expect(body().getByRole('menuitemradio', { name: 'Newest first' })).toHaveAttribute('aria-checked', 'false')
  },
})

/** Space toggles statuses on and off and the menu stays open; the trigger shows the count. */
export const SelectsSeveral = meta.story({
  args: { defaultOpen: false } as never,
  render: multi,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Status (2)' }))
    const approved = await body().findByRole('menuitemcheckbox', { name: 'Approved' })
    approved.focus()
    await userEvent.keyboard(' ')
    await expect(approved).toHaveAttribute('aria-checked', 'true')
    await expect(body().getByRole('menu')).toBeVisible()
    await userEvent.click(body().getByRole('menuitemcheckbox', { name: 'In review' }))
    await expect(body().getByRole('menuitemcheckbox', { name: 'In review' })).toHaveAttribute('aria-checked', 'false')
    await expect((args as unknown as StoryArgs).onCheckedChange).toHaveBeenLastCalledWith(['Overdue', 'Approved'])
    await expect(canvas.getByRole('button', { name: 'Status (2)' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body().queryByRole('menu')).toBeNull())
  },
})
