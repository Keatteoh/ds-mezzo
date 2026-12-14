import preview from '../../../.storybook/preview'
import { RadioGroup } from '@/components/atoms/radio-group'
import { paymentTerms } from '@/prototype/form-fields'
import { RadioField } from './radio-field'

const { groupLabel, options } = paymentTerms
const option = options[1]

const meta = preview.meta({
  title: 'Molecules/Radio',
  component: RadioField,
  tags: ['autodocs'],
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
