import preview from '../../../.storybook/preview'
import { workEmail } from '@/prototype/work-email'
import { TextField } from './text-field'

const { label, placeholder, helperText, value, error } = workEmail

const meta = preview.meta({
  title: 'Molecules/Text field',
  component: TextField,
  tags: ['autodocs'],
  args: { label, placeholder, helperText, type: 'email' },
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

export const Filled = meta.story({ args: { defaultValue: value } })

export const FilledHover = meta.story({
  args: { defaultValue: value },
  parameters: { pseudo: { hover: true } },
})

export const FilledFocus = meta.story({
  args: { defaultValue: value },
  parameters: { pseudo: { focusVisible: true } },
})

export const FilledError = meta.story({ args: { defaultValue: value, error } })

export const FilledDisabled = meta.story({ args: { defaultValue: value, disabled: true } })
