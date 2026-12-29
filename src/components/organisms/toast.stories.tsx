import * as React from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { ordersToApprove, toastMessages, toastTrigger } from '@/prototype/toasts'
import { Button } from '@/components/atoms/button'
import { Toast, Toaster, ToastProvider, ToastViewport, type ToastTone } from './toast'
import { toast, type ToastOptions } from './toast-store'

const tones = ['neutral', 'success', 'warning', 'danger', 'info'] as const

/** A message from src/prototype/toasts.ts, with a Storybook spy on its action. */
const message = (tone: ToastTone) => ({
  tone,
  title: toastMessages[tone].title,
  description: toastMessages[tone].description,
  action: { ...toastMessages[tone].action, onClick: fn() },
})

// Docs live in toast.mdx (overview, API, micro-interaction spec), so no autodocs tag.
const meta = preview.meta({
  title: 'Organisms/Toast',
  component: Toast,
  // State stories render one Toast directly and stay open (duration Infinity) so they can be
  // looked at. The stories further down send real toasts with toast() and a Toaster.
  args: { ...message('success'), duration: Infinity },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
    duration: { control: 'number' },
  },
  // The story name in the label keeps each region's name unique when the docs page shows many.
  render: (args, { name }) => (
    <ToastProvider>
      <Toast {...args} />
      <ToastViewport label={`${name} notifications ({hotkey})`} />
    </ToastProvider>
  ),
  decorators: [
    // The transform makes this box the containing block of the fixed viewport, so each story
    // shows its toasts in its own canvas instead of the page corner.
    (Story) => (
      <div className="relative min-h-64 [transform:translateZ(0)]">
        <Story />
      </div>
    ),
  ],
  // toast() keeps its list for the whole page, so close what an earlier story left open.
  beforeEach: () => {
    toast.dismiss()
  },
})

/** Adds the one Toaster a page needs, after the story. */
const withToaster = (Story: () => React.ReactNode) => (
  <>
    <Story />
    <Toaster />
  </>
)

// Kalka Tone = Neutral, Success, Warning, Danger, Info.
export const Neutral = meta.story({ args: message('neutral') })
export const Success = meta.story({ args: message('success') })
export const Warning = meta.story({ args: message('warning') })
/** Danger is announced at once and stays until it is dismissed. */
export const Danger = meta.story({ args: message('danger') })
export const Info = meta.story({ args: message('info') })

export const NeutralDark = meta.story({ args: message('neutral'), globals: { theme: 'dark' } })
export const SuccessDark = meta.story({ args: message('success'), globals: { theme: 'dark' } })
export const WarningDark = meta.story({ args: message('warning'), globals: { theme: 'dark' } })
export const DangerDark = meta.story({ args: message('danger'), globals: { theme: 'dark' } })
export const InfoDark = meta.story({ args: message('info'), globals: { theme: 'dark' } })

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

export const FocusDark = meta.story({ ...Focus.input, globals: { theme: 'dark' } })

/** Tab from the toast reaches the action, with the Button focus ring. */
export const ActionFocus = meta.story({
  parameters: { pseudo: { focusVisible: ['[data-toast-part="action"]'] } },
})

/** Pointer on the action. Hovering anywhere on the toast also pauses its timer. */
export const ActionHover = meta.story({ parameters: { pseudo: { hover: ['[data-toast-part="action"]'] } } })

/** Pointer on the close button. */
export const CloseHover = meta.story({ parameters: { pseudo: { hover: ['[data-toast-part="close"]'] } } })

/**
 * One button per tone, each calling toast(). Click several: they stack from the bottom, newest
 * last, and a fourth closes the oldest.
 */
export const TriggerEachTone = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2 p-6">
      {tones.map((tone) => (
        <Button key={tone} variant="secondary" onClick={() => toast(message(tone))}>
          {tone[0].toUpperCase() + tone.slice(1)}
        </Button>
      ))}
    </div>
  ),
  decorators: [withToaster, (Story) => <div className="min-h-112"><Story /></div>],
})

/** Shows the given toasts once, by id, so a re-render doesn't add them again. */
function ShowOnMount({ toasts }: { toasts: ToastOptions[] }) {
  React.useEffect(() => {
    toasts.forEach((options) => toast(options))
  }, [toasts])
  return null
}

const stack: ToastOptions[] = [
  { id: 'stack-success', ...message('success'), duration: Infinity },
  { id: 'stack-warning', ...message('warning'), duration: Infinity },
  { id: 'stack-neutral', tone: 'neutral', title: toastMessages.titleOnly.title, duration: Infinity },
]

/** Several at once stack from the bottom, newest last, 8 px apart. */
export const Stack = meta.story({
  render: () => <ShowOnMount toasts={stack} />,
  // The toasts are out of the page flow, so give the canvas room for all three.
  decorators: [withToaster, (Story) => <div className="min-h-112"><Story /></div>],
})

type SendOrderProps = { tone?: ToastTone; duration?: number }

/** A button that sends a toast each time it is clicked, as a page would after saving. */
function SendOrder({ tone = 'success', duration }: SendOrderProps) {
  return (
    <div className="p-6">
      <Button onClick={() => toast({ ...message(tone), duration })}>{toastTrigger}</Button>
    </div>
  )
}

const sendOrder = (canvasElement: HTMLElement) =>
  userEvent.click(within(canvasElement).getByRole('button', { name: toastTrigger }))

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Sending the order shows the toast, with its title, description, action and close button. */
export const ShowsOnAction = meta.story({
  render: () => <SendOrder />,
  decorators: [withToaster],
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
  decorators: [withToaster],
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
  decorators: [withToaster],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await sendOrder(canvasElement)
    const title = await canvas.findByText(toastMessages.success.title)
    const toastElement = title.closest<HTMLElement>('[data-slot="toast"]')!
    await userEvent.hover(toastElement)
    await wait(2000)
    await expect(canvas.getByText(toastMessages.success.title)).toBeVisible()
    await userEvent.unhover(toastElement)
    await waitFor(() => expect(canvas.queryByText(toastMessages.success.title)).toBeNull(), {
      timeout: 4000,
    })
  },
})

/** F8 jumps to the toasts, Tab focuses the newest, Escape dismisses it. */
export const DismissWithKeyboard = meta.story({
  render: () => <SendOrder />,
  decorators: [withToaster],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await sendOrder(canvasElement)
    const title = await canvas.findByText(toastMessages.success.title)
    const toastElement = title.closest<HTMLElement>('[data-slot="toast"]')!
    await userEvent.keyboard('[F8]')
    await expect(canvasElement.querySelector('[data-slot="toast-viewport"]')).toHaveFocus()
    await userEvent.tab()
    await expect(toastElement).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.queryByText(toastMessages.success.title)).toBeNull())
  },
})

/** The Save button sits two components down and calls toast() itself: no props, no state. */
function SaveButton() {
  return (
    <Button type="submit" onClick={() => toast({ tone: 'success', ...toastMessages.saved })}>
      Save
    </Button>
  )
}

function OrderFormFooter() {
  return (
    <div className="flex justify-end gap-2 border-t border-border pt-4">
      <Button type="button" variant="secondary">
        Cancel
      </Button>
      <SaveButton />
    </div>
  )
}

function EditOrderForm() {
  return (
    <form
      aria-label={`Edit ${ordersToApprove[0]}`}
      className="m-6 flex max-w-96 flex-col gap-4 rounded-md border border-border bg-card p-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <h2 className="text-base leading-6 font-semibold text-foreground">{`Edit ${ordersToApprove[0]}`}</h2>
      <OrderFormFooter />
    </form>
  )
}

/** A Save button nested in a form shows a toast through toast(), with the Toaster at the root. */
export const ShowsFromNestedButton = meta.story({
  render: () => <EditOrderForm />,
  decorators: [withToaster],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const form = canvas.getByRole('form', { name: `Edit ${ordersToApprove[0]}` })
    await userEvent.click(within(form).getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(canvas.getByText(toastMessages.saved.title)).toBeVisible())
  },
})

/** Approving a fourth order closes the oldest toast, so no more than three are open. */
export const KeepsThreeAtMost = meta.story({
  render: () => {
    let next = 0
    return (
      <div className="p-6">
        <Button
          onClick={() => {
            const order = ordersToApprove[next++ % ordersToApprove.length]
            toast({ tone: 'success', title: `${order} approved`, duration: Infinity })
          }}
        >
          Approve next order
        </Button>
      </div>
    )
  },
  decorators: [withToaster, (Story) => <div className="min-h-112"><Story /></div>],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const approve = canvas.getByRole('button', { name: 'Approve next order' })
    for (let i = 0; i < 3; i++) await userEvent.click(approve)
    await waitFor(() => expect(canvas.getByText(`${ordersToApprove[2]} approved`)).toBeVisible())
    await expect(canvasElement.querySelectorAll('[data-slot="toast"]')).toHaveLength(3)
    await userEvent.click(approve)
    await waitFor(() => expect(canvas.queryByText(`${ordersToApprove[0]} approved`)).toBeNull())
    await expect(canvas.getByText(`${ordersToApprove[3]} approved`)).toBeVisible()
    await expect(canvasElement.querySelectorAll('[data-slot="toast"]')).toHaveLength(3)
  },
})
