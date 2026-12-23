import { expect, screen, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { costCentre } from '@/prototype/form-fields'
import { SelectField } from './select-field'

const { label, value, options, placeholder, helperText, error } = costCentre

const meta = preview.meta({
  title: 'Molecules/Select',
  component: SelectField,
  tags: ['autodocs'],
  args: { label, options, placeholder, helperText, defaultValue: value },
  // Storybook's object editor puts an <li> outside a list, which fails axe on the docs page.
  // The props table still describes `options`; it just can't be edited there.
  argTypes: { options: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story()

export const Hover = meta.story({ parameters: { pseudo: { hover: true } } })

export const Focus = meta.story({ parameters: { pseudo: { focusVisible: true } } })

export const Error = meta.story({ args: { error } })

export const Disabled = meta.story({ args: { disabled: true } })

/** Nothing selected yet. Not drawn in Kalka; uses the text field's placeholder colour. */
export const Empty = meta.story({ args: { defaultValue: undefined } })

/** Choosing an option from the menu. Kalka doesn't draw the open menu yet. */
export const Choosing = meta.story({
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox', { name: label })
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole('option', { name: options[1].label }))
    await expect(trigger).toHaveTextContent(options[1].label)
  },
})
