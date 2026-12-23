import { LinkIcon } from 'lucide-react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { tooltipLabels } from '@/prototype/tooltips'
import { Button } from './button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip'

type DemoProps = {
  label: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** Force the tooltip open, for static state stories. Leave unset to use hover and focus. */
  open?: boolean
}

/** An icon-only button, the main reason for a tooltip: it names the action. */
function TooltipDemo({ label, side = 'top', open }: DemoProps) {
  return (
    <Tooltip open={open}>
      <TooltipTrigger asChild>
        <Button variant="secondary" size="icon" aria-label={label}>
          <LinkIcon aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}

// Docs live in tooltip.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Atoms/Tooltip',
  // Tooltip is the component this page documents, so the components manifest names it; the
  // stories draw it through the icon-button demo above, whose props are the controls.
  component: Tooltip,
  render: (args: DemoProps) => <TooltipDemo {...args} />,
  args: { label: tooltipLabels.copyLink },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] },
    open: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        {/* Room on every side, so each placement fits in the canvas. */}
        <div className="flex min-h-48 items-center justify-center p-16">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
})

// The pseudo-states add-on draws the trigger's hover and focus ring. It can't fire Radix's
// pointer and focus events, so the open stories also force `open`.
const hover = { pseudo: { hover: true } }
const focus = { pseudo: { focusVisible: true } }

/** At rest: closed. */
export const Closed = meta.story()

/** Pointer on the trigger: opens after the provider's delay (700 ms). */
export const OpenOnHover = meta.story({ args: { open: true }, parameters: hover })

/** Keyboard focus on the trigger: opens at once, with the focus ring. */
export const OpenOnFocus = meta.story({ args: { open: true }, parameters: focus })

// Kalka Side = Top, Bottom, Left, Right. Radix flips the side when there isn't room.
export const Top = meta.story({ args: { open: true, side: 'top' } })
export const Bottom = meta.story({ args: { open: true, side: 'bottom' } })
export const Left = meta.story({ args: { open: true, side: 'left' } })
export const Right = meta.story({ args: { open: true, side: 'right' } })

/** Longer text wraps at 240 px. Keep tooltips to a short phrase; this is the limit. */
export const LongText = meta.story({ args: { open: true, label: tooltipLabels.long } })

/**
 * A disabled control gets no pointer or focus events, so it can't show a tooltip. Say why it
 * is disabled in visible text next to it instead.
 */
export const DisabledTrigger = meta.story({
  render: () => (
    <div className="flex items-center gap-4">
      <Button variant="secondary" disabled>
        {tooltipLabels.withdraw}
      </Button>
      <p className="text-sm text-muted-foreground">{tooltipLabels.disabledReason}</p>
    </div>
  ),
})

/** Hovering opens it, and the trigger is described by the tooltip. Leaving closes it. */
export const HoverOpensAndCloses = meta.story({
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: tooltipLabels.copyLink })
    await userEvent.hover(trigger)
    await expect(await screen.findByRole('tooltip', {}, { timeout: 2000 })).toHaveTextContent(tooltipLabels.copyLink)
    await expect(trigger).toHaveAttribute('aria-describedby')
    // Radix keeps it open while the pointer may be heading to the tooltip, and closes on the
    // next move elsewhere, so leave the trigger and then move over the empty canvas.
    await userEvent.unhover(trigger)
    await userEvent.pointer({ target: canvasElement, coords: { clientX: 0, clientY: 0 } })
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
  },
})

/** Tab opens it at once, Escape closes it, and focus stays on the trigger. */
export const FocusOpensEscapeCloses = meta.story({
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: tooltipLabels.copyLink })
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await expect(await screen.findByRole('tooltip')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
})
