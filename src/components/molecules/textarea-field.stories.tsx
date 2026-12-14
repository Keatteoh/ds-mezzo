import preview from '../../../.storybook/preview'
import { changeReason } from '@/prototype/form-fields'
import { TextareaField } from './textarea-field'

const { label, value, helperText, error, maxLength } = changeReason

const meta = preview.meta({
  title: 'Molecules/Textarea',
  component: TextareaField,
  tags: ['autodocs'],
  args: { label, helperText, maxLength, defaultValue: value },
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
