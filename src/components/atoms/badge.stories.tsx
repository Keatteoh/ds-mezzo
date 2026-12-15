import { CalendarIcon, CheckIcon, CircleAlertIcon, CircleDashedIcon, ClockIcon, TriangleAlertIcon } from 'lucide-react'

import preview from '../../../.storybook/preview'
import { approvalStatuses } from '@/prototype/statuses'
import { Badge } from './badge'

// A badge is a static label: not focusable, no hover, pressed, focus or disabled state, so
// there are no pseudo-state stories. Each Kalka tone is shown with and without its icon.
const meta = preview.meta({
  title: 'Atoms/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: approvalStatuses.neutral },
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'danger', 'info'],
    },
  },
})

const withIcon = (Icon: typeof CheckIcon, label: string) => (
  <>
    <Icon aria-hidden="true" />
    {label}
  </>
)

export const Neutral = meta.story()
export const NeutralIcon = meta.story({ args: { children: withIcon(CircleDashedIcon, approvalStatuses.neutral) } })

export const Primary = meta.story({ args: { variant: 'primary', children: approvalStatuses.primary } })
export const PrimaryIcon = meta.story({ args: { variant: 'primary', children: withIcon(ClockIcon, approvalStatuses.primary) } })

export const Success = meta.story({ args: { variant: 'success', children: approvalStatuses.success } })
export const SuccessIcon = meta.story({ args: { variant: 'success', children: withIcon(CheckIcon, approvalStatuses.success) } })

export const Warning = meta.story({ args: { variant: 'warning', children: approvalStatuses.warning } })
export const WarningIcon = meta.story({
  args: { variant: 'warning', children: withIcon(TriangleAlertIcon, approvalStatuses.warning) },
})

export const Danger = meta.story({ args: { variant: 'danger', children: approvalStatuses.danger } })
export const DangerIcon = meta.story({ args: { variant: 'danger', children: withIcon(CircleAlertIcon, approvalStatuses.danger) } })

export const Info = meta.story({ args: { variant: 'info', children: approvalStatuses.info } })
export const InfoIcon = meta.story({ args: { variant: 'info', children: withIcon(CalendarIcon, approvalStatuses.info) } })

/** Every tone side by side, with icons, on the surface a badge usually sits on. */
export const AllTones = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-4 rounded-lg bg-card p-6">
      <Badge>{withIcon(CircleDashedIcon, approvalStatuses.neutral)}</Badge>
      <Badge variant="primary">{withIcon(ClockIcon, approvalStatuses.primary)}</Badge>
      <Badge variant="success">{withIcon(CheckIcon, approvalStatuses.success)}</Badge>
      <Badge variant="warning">{withIcon(TriangleAlertIcon, approvalStatuses.warning)}</Badge>
      <Badge variant="danger">{withIcon(CircleAlertIcon, approvalStatuses.danger)}</Badge>
      <Badge variant="info">{withIcon(CalendarIcon, approvalStatuses.info)}</Badge>
    </div>
  ),
})
