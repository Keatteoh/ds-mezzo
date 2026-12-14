import preview from '../../../.storybook/preview'
import { Button } from './button'

const meta = preview.meta({
  title: 'Atoms/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Button' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'],
    },
    size: {
      control: 'select',
      options: ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'],
    },
    asChild: { control: false },
  },
})

export const Default = meta.story()

export const Outline = meta.story({ args: { variant: 'outline' } })

export const Secondary = meta.story({ args: { variant: 'secondary' } })

export const Ghost = meta.story({ args: { variant: 'ghost' } })

export const Destructive = meta.story({ args: { variant: 'destructive' } })

export const Disabled = meta.story({ args: { disabled: true } })

// Interaction states Kalka draws for Primary, Secondary and Tertiary.
const hover = { pseudo: { hover: true } }
const focus = { pseudo: { focusVisible: true } }
const pressed = { pseudo: { hover: true, active: true } }

export const DefaultHover = meta.story({ parameters: hover })
export const DefaultFocus = meta.story({ parameters: focus })
export const DefaultPressed = meta.story({ parameters: pressed })

export const SecondaryHover = meta.story({ args: { variant: 'secondary' }, parameters: hover })
export const SecondaryFocus = meta.story({ args: { variant: 'secondary' }, parameters: focus })
export const SecondaryPressed = meta.story({ args: { variant: 'secondary' }, parameters: pressed })

export const GhostHover = meta.story({ args: { variant: 'ghost' }, parameters: hover })
export const GhostFocus = meta.story({ args: { variant: 'ghost' }, parameters: focus })
export const GhostPressed = meta.story({ args: { variant: 'ghost' }, parameters: pressed })
export const GhostDisabled = meta.story({ args: { variant: 'ghost', disabled: true } })
