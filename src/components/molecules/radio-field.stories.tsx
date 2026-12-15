import { expect, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { RadioGroup } from '@/components/atoms/radio-group'
import { paymentTerms } from '@/prototype/form-fields'
import { RadioField } from './radio-field'

const { groupLabel, options } = paymentTerms
const option = options[1]

// Docs live in radio-field.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Molecules/Radio',
  component: RadioField,
  args: option,
  decorators: [
    (Story, { parameters }) => (
      <RadioGroup aria-label={groupLabel} defaultValue={parameters.selected}>
        <Story />
      </RadioGroup>
    ),
  ],
})

const hover = { pseudo: { hover: true } }
const focus = { pseudo: { focusVisible: true } }
const selected = { selected: option.value }

export const Unselected = meta.story()
export const UnselectedHover = meta.story({ parameters: hover })
export const UnselectedFocus = meta.story({ parameters: focus })
export const UnselectedDisabled = meta.story({ args: { disabled: true } })

export const Selected = meta.story({ parameters: selected })
export const SelectedHover = meta.story({ parameters: { ...selected, ...hover } })
export const SelectedFocus = meta.story({ parameters: { ...selected, ...focus } })
export const SelectedDisabled = meta.story({ args: { disabled: true }, parameters: selected })

/** Options in one group: choosing one clears the others, and arrow keys move between them. */
export const Group = meta.story({
  parameters: selected,
  render: () => (
    <>
      {options.map((o) => (
        <RadioField key={o.value} {...o} />
      ))}
    </>
  ),
})

/**
 * Arrow keys move and select, wrapping at the ends; Enter doesn't select, and clicking the
 * selected option keeps it. Radix selects on focus only while an arrow key is down, and moves
 * focus a tick later, so each press holds the key until the selection lands.
 */
export const KeyboardArrows = meta.story({
  parameters: selected,
  render: Group.input.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first, second, third] = options.map((o) => canvas.getByRole('radio', { name: o.label }))
    const arrowTo = async (key: string, target: HTMLElement) => {
      await userEvent.keyboard(`{${key}>}`)
      await waitFor(() => expect(target).toHaveFocus())
      await waitFor(() => expect(target).toHaveAttribute('aria-checked', 'true'))
      await userEvent.keyboard(`{/${key}}`)
    }

    await userEvent.tab()
    await expect(second).toHaveFocus()
    await arrowTo('ArrowDown', third)
    await expect(second).toHaveAttribute('aria-checked', 'false')
    await arrowTo('ArrowDown', first)
    await arrowTo('ArrowUp', third)
    await userEvent.keyboard('{Enter}')
    await expect(third).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(third)
    await expect(third).toHaveAttribute('aria-checked', 'true')
  },
})
