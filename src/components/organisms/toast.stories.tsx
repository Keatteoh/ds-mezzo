import * as React from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { toastMessages, toastTrigger } from '@/prototype/toasts'
import { Button } from '@/components/atoms/button'
import { Toast, ToastProvider, ToastViewport, type ToastTone } from './toast'

const tones = ['neutral', 'success', 'warning', 'danger', 'info'] as const

/** A message from src/prototype/toasts.ts, with a Storybook spy on its action. */
const message = (tone: ToastTone) => ({
  tone,
  title: toastMessages[tone].title,
  description: toastMessages[tone].description,
  action: { ...toastMessages[tone].action, onClick: fn() },
})

// Docs live in toast.mdx (overview, states, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/Toast',
  component: Toast,
  // State stories stay open (duration Infinity) so they can be looked at; the interaction
  // stories below send real toasts with real timers.
  args: { ...message('success'), duration: Infinity },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
    duration: { control: 'number' },
  },
  decorators: [
    (Story) => (
      <ToastProvider>
        {/* The transform makes this box the containing block of the fixed viewport, so each
            story shows its toasts in its own canvas instead of the page corner. */}
        <div className="relative min-h-64 [transform:translateZ(0)]">
          <Story />
          <ToastViewport />
        </div>
      </ToastProvider>
    ),
  ],
})

// Kalka Tone = Neutral, Success, Warning, Danger, Info.
export const Neutral = meta.story({ args: message('neutral') })
export const Success = meta.story({ args: message('success') })
export const Warning = meta.story({ args: message('warning') })
/** Danger is announced at once and stays until it is dismissed. */
export const Danger = meta.story({ args: message('danger') })
export const Info = meta.story({ args: message('info') })

/** A title is enough for a small confirmation. */
export const TitleOnly = meta.story({
  args: { tone: 'neutral', title: toastMessages.titleOnly.title, description: undefined, action: undefined },
})

/** Without an action the text block keeps its bottom padding. */
export const WithoutAction = meta.story({ args: { action: undefined } })

/** The longest copy a toast should carry. It wraps; the close button stays at the top. */
export const LongText = meta.story({
  args: { title: toastMessages.long.title, description: toastMessages.long.description, action: undefined },
})

/** Kalka State = Focus: F8, then Tab, puts keyboard focus on the toast. Its timer is paused. */
export const Focus = meta.story({ parameters: { pseudo: { focusVisible: ['[data-slot="toast"]'] } } })

/** Tab from the toast reaches the action, with the Button focus ring. */
export const ActionFocus = meta.story({
  parameters: { pseudo: { focusVisible: ['[data-toast-part="action"]'] } },
})

/** Pointer on the action. Hovering anywhere on the toast also pauses its timer. */
export const ActionHover = meta.story({ parameters: { pseudo: { hover: ['[data-toast-part="action"]'] } } })

/** Pointer on the close button. */
export const CloseHover = meta.story({ parameters: { pseudo: { hover: ['[data-toast-part="close"]'] } } })

/** Several at once stack from the bottom, newest last, 8 px apart. */
export const Stack = meta.story({
  render: () => (
    <>
      <Toast {...message('success')} duration={Infinity} />
      <Toast {...message('warning')} duration={Infinity} />
      <Toast tone="neutral" title={toastMessages.titleOnly.title} duration={Infinity} />
    </>
  ),
  // The toasts are out of the page flow, so give the canvas room for all three.
  decorators: [(Story) => <div className="min-h-112"><Story /></div>],
})

type SendOrderProps = { tone?: ToastTone; duration?: number }

/** A button that sends a toast each time it is clicked, as a page would after saving. */
function SendOrder({ tone = 'success', duration }: SendOrderProps) {
  const [sent, setSent] = React.useState<number[]>([])
  return (
    <div className="p-6">
      <Button onClick={() => setSent((ids) => [...ids, ids.length])}>{toastTrigger}</Button>
      {sent.map((id) => (
        <Toast key={id} {...message(tone)} duration={duration} />
      ))}
    </div>
  )
}

const sendOrder = (canvasElement: HTMLElement) =>
  userEvent.click(within(canvasElement).getByRole('button', { name: toastTrigger }))

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Sending the order shows the toast, with its title, description, action and close button. */
export const ShowsOnAction = meta.story({
  render: () => <SendOrder />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByText(toastMessages.success.title)).toBeNull()
    await sendOrder(canvasElement)
    // It fades in, so wait for it to be fully shown.
    await waitFor(() => expect(canvas.getByText(toastMessages.success.title)).toBeVisible())
    await expect(canvas.getByText(toastMessages.success.description)).toBeVisible()
    await expect(canvas.getByRole('button', { name: toastMessages.success.action.label })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Dismiss' })).toBeVisible()
  },
})

/** It closes by itself after its duration (shortened to 1 s here; 5 s by default). */
export const AutoDismisses = meta.story({
  render: () => <SendOrder duration={1000} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await sendOrder(canvasElement)
    // It fades in, so wait for it to be fully shown.
    await waitFor(() => expect(canvas.getByText(toastMessages.success.title)).toBeVisible())
    await waitFor(() => expect(canvas.queryByText(toastMessages.success.title)).toBeNull(), {
      timeout: 4000,
    })
  },
})

/** The timer stops while the pointer is on the toast, and starts again when it leaves. */
export const PausesOnHover = meta.story({
  render: () => <SendOrder duration={1000} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await sendOrder(canvasElement)
    const title = await canvas.findByText(toastMessages.success.title)
    const toast = title.closest<HTMLElement>('[data-slot="toast"]')!
    await userEvent.hover(toast)
    await wait(2000)
    await expect(canvas.getByText(toastMessages.success.title)).toBeVisible()
    await userEvent.unhover(toast)
    await waitFor(() => expect(canvas.queryByText(toastMessages.success.title)).toBeNull(), {
      timeout: 4000,
    })
  },
})

/** F8 jumps to the toasts, Tab focuses the newest, Escape dismisses it. */
export const DismissWithKeyboard = meta.story({
  render: () => <SendOrder />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await sendOrder(canvasElement)
    const title = await canvas.findByText(toastMessages.success.title)
    const toast = title.closest<HTMLElement>('[data-slot="toast"]')!
    await userEvent.keyboard('[F8]')
    await expect(canvasElement.querySelector('[data-slot="toast-viewport"]')).toHaveFocus()
    await userEvent.tab()
    await expect(toast).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.queryByText(toastMessages.success.title)).toBeNull())
  },
})
