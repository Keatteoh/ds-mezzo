import { expect, fn, userEvent, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { notifyApprovers } from '@/prototype/form-fields'
import { CheckboxField } from './checkbox-field'

// Docs live in checkbox-field.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Molecules/Checkbox',
  component: CheckboxField,
  args: { label: notifyApprovers.label, onCheckedChange: fn() },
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

/** A parent box whose children are only partly checked, such as a table's select-all. */
export const Indeterminate = meta.story({ args: { defaultChecked: 'indeterminate' } })
export const IndeterminateHover = meta.story({ args: { defaultChecked: 'indeterminate' }, parameters: hover })
export const IndeterminateFocus = meta.story({ args: { defaultChecked: 'indeterminate' }, parameters: focus })
export const IndeterminateDisabled = meta.story({ args: { defaultChecked: 'indeterminate', disabled: true } })

/** Clicking an indeterminate box checks it. */
export const IndeterminateToChecked = meta.story({
  args: { defaultChecked: 'indeterminate' },
  play: async ({ args, canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: notifyApprovers.label })
    await expect(box).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(box)
    await expect(box).toHaveAttribute('aria-checked', 'true')
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
  },
})

/** Space toggles; Enter doesn't, so it can still submit the form. Clicking the label toggles too. */
export const KeyboardToggle = meta.story({
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvas.getByRole('checkbox', { name: notifyApprovers.label })
    box.focus()
    await userEvent.keyboard('{Enter}')
    await expect(box).toHaveAttribute('aria-checked', 'false')
    await userEvent.keyboard(' ')
    await expect(box).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(canvas.getByText(notifyApprovers.label))
    await expect(box).toHaveAttribute('aria-checked', 'false')
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2)
  },
})
