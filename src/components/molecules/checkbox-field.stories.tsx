import preview from '../../../.storybook/preview'
import { notifyApprovers } from '@/prototype/form-fields'
import { CheckboxField } from './checkbox-field'

const meta = preview.meta({
  title: 'Molecules/Checkbox',
  component: CheckboxField,
  tags: ['autodocs'],
  args: { label: notifyApprovers.label },
})

const hover = { pseudo: { hover: true } }
const focus = { pseudo: { focusVisible: true } }

export const Unchecked = meta.story()
export const UncheckedHover = meta.story({ parameters: hover })
export const UncheckedFocus = meta.story({ parameters: focus })
export const UncheckedDisabled = meta.story({ args: { disabled: true } })

export const Checked = meta.story({ args: { defaultChecked: true } })
export const CheckedHover = meta.story({ args: { defaultChecked: true }, parameters: hover })
export const CheckedFocus = meta.story({ args: { defaultChecked: true }, parameters: focus })
export const CheckedDisabled = meta.story({ args: { defaultChecked: true, disabled: true } })
