import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { autoApprove } from '@/prototype/form-fields'
import { SwitchField } from './switch-field'

// Docs live in switch-field.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Molecules/Switch',
  component: SwitchField,
  args: { label: autoApprove.label, onCheckedChange: fn() },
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

/** Space and Enter both toggle, and each change is reported at once. */
export const KeyboardToggle = meta.story({
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch', { name: autoApprove.label })
    control.focus()
    await userEvent.keyboard(' ')
    await expect(control).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(control).toHaveAttribute('aria-checked', 'false')
    await expect(args.onCheckedChange).toHaveBeenNthCalledWith(1, true)
    await expect(args.onCheckedChange).toHaveBeenNthCalledWith(2, false)
  },
})
