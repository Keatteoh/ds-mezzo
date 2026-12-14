import preview from '../../../.storybook/preview'
import { autoApprove } from '@/prototype/form-fields'
import { SwitchField } from './switch-field'

const meta = preview.meta({
  title: 'Molecules/Switch',
  component: SwitchField,
  tags: ['autodocs'],
  args: { label: autoApprove.label },
})

const hover = { pseudo: { hover: true } }
const focus = { pseudo: { focusVisible: true } }

export const Off = meta.story()
export const OffHover = meta.story({ parameters: hover })
export const OffFocus = meta.story({ parameters: focus })
export const OffDisabled = meta.story({ args: { disabled: true } })

export const On = meta.story({ args: { defaultChecked: true } })
export const OnHover = meta.story({ args: { defaultChecked: true }, parameters: hover })
export const OnFocus = meta.story({ args: { defaultChecked: true }, parameters: focus })
export const OnDisabled = meta.story({ args: { defaultChecked: true, disabled: true } })
