import * as React from 'react'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'

import preview from '../../../.storybook/preview'
import { deleteOrdersConfirmation as copy } from '@/prototype/confirmations'
import { Button } from './button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogError,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'

type Phase = 'idle' | 'deleting' | 'error'

type DemoProps = {
  /** Start open. Leave unset to open it with the trigger. */
  defaultOpen?: boolean
  /** Start in this state, for the static state stories. */
  phase?: Phase
  /** How the delete ends when it is confirmed. */
  outcome?: 'success' | 'error'
  /** How long the delete takes, in ms. */
  delay?: number
  /** The canvas the dialog is drawn in: the Kalka frame sizes. */
  frame?: 'desktop' | 'mobile'
  onConfirm?: () => void
  onOpenChange?: (open: boolean) => void
}

/**
 * The Kalka destructive confirmation, wired like a real page: the action keeps the dialog open
 * while the delete runs, closes it on success and shows the error on failure.
 */
function DeleteOrdersDialog({
  defaultOpen = false,
  phase: initialPhase = 'idle',
  outcome = 'success',
  delay = 600,
  frame = 'desktop',
  onConfirm,
  onOpenChange,
}: DemoProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [phase, setPhase] = React.useState<Phase>(initialPhase)
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null)
  const deleting = phase === 'deleting'

  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (next) setPhase('idle')
    onOpenChange?.(next)
  }

  return (
    // The transform makes this box the containing block of the fixed dialog, so each story draws
    // its dialog in its own frame instead of over the whole page.
    <div
      ref={setContainer}
      data-frame={frame}
      className={
        'relative overflow-hidden rounded-md bg-background p-6 [transform:translateZ(0)] ' +
        (frame === 'mobile' ? 'h-[667px] w-[375px]' : 'h-[400px] w-[640px]')
      }
    >
      <AlertDialog open={open} onOpenChange={changeOpen}>
        {/* The page behind the dialog. Radix hides it from screen readers while the dialog is
            open; inert also takes it out of the tab order, which the focus trap does anyway. */}
        <div inert={open}>
          <AlertDialogTrigger asChild>
            <Button variant="secondary">{copy.trigger}</Button>
          </AlertDialogTrigger>
        </div>
        {container && (
          <AlertDialogContent container={container} busy={deleting}>
            <AlertDialogHeader>
              <AlertDialogTitle>{copy.title}</AlertDialogTitle>
              <AlertDialogDescription>{copy.description}</AlertDialogDescription>
            </AlertDialogHeader>
            {phase === 'error' && <AlertDialogError>{copy.error}</AlertDialogError>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>{copy.cancel}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                loading={deleting}
                onClick={(event) => {
                  // Stay open until the delete finishes.
                  event.preventDefault()
                  onConfirm?.()
                  setPhase('deleting')
                  window.setTimeout(() => {
                    if (outcome === 'error') {
                      setPhase('error')
                    } else {
                      setPhase('idle')
                      changeOpen(false)
                    }
                  }, delay)
                }}
              >
                {copy.confirm}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </div>
  )
}

// Docs live in alert-dialog.mdx. Each story renders in its own iframe there, because an open
// modal dialog traps focus and hides the rest of the page from screen readers.
const meta = preview.meta({
  title: 'Atoms/AlertDialog',
  // AlertDialog is the component this page documents, so the components manifest names it; the
  // stories draw it through the delete-orders demo above, whose props are the controls.
  component: AlertDialog,
  render: (args: DemoProps) => <DeleteOrdersDialog {...args} />,
  args: { onConfirm: fn(), onOpenChange: fn() },
  argTypes: {
    phase: { control: 'inline-radio', options: ['idle', 'deleting', 'error'] },
    outcome: { control: 'inline-radio', options: ['success', 'error'] },
    frame: { control: 'inline-radio', options: ['desktop', 'mobile'] },
    delay: { control: 'number' },
  },
  parameters: { docs: { story: { inline: false, height: '460px' } } },
})

const dialog = (canvasElement: HTMLElement) => within(canvasElement).getByRole('alertdialog')
const button = (canvasElement: HTMLElement, name: string | RegExp) =>
  within(canvasElement).getByRole('button', { name })

/** Closed: the page with its trigger. Opening moves focus to Cancel; Escape closes and returns it. */
export const Closed = meta.story({
  play: async ({ canvasElement, args }) => {
    const trigger = button(canvasElement, copy.trigger)
    await userEvent.click(trigger)
    const box = dialog(canvasElement)
    await expect(box).toHaveAccessibleName(copy.title)
    await expect(box).toHaveAccessibleDescription(copy.description)
    await waitFor(() => expect(button(canvasElement, copy.cancel)).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(within(canvasElement).queryByRole('alertdialog')).toBeNull())
    await expect(trigger).toHaveFocus()
    await expect(args.onConfirm).not.toHaveBeenCalled()
  },
})

/** Kalka "Open": the scrim over the page, focus on Cancel, the safe choice. */
export const Open = meta.story({
  args: { defaultOpen: true },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(button(canvasElement, copy.cancel)).toHaveFocus())
  },
})

/** Kalka "Confirm hover": the pointer on the action. */
export const ConfirmHover = meta.story({
  args: { defaultOpen: true },
  parameters: { pseudo: { hover: ['[data-variant="destructive"]'] } },
})

/** Kalka "Confirm focus": Tab moves from Cancel to the action, with the focus ring. */
export const ConfirmFocus = meta.story({
  args: { defaultOpen: true },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(button(canvasElement, copy.cancel)).toHaveFocus())
    await userEvent.tab()
    await expect(button(canvasElement, copy.confirm)).toHaveFocus()
  },
})

/**
 * Kalka "Deleting": the action shows a spinner at the same width, Cancel is disabled and Escape
 * does nothing until the delete ends.
 */
export const Deleting = meta.story({
  args: { defaultOpen: true, phase: 'deleting' },
  play: async ({ canvasElement }) => {
    const box = dialog(canvasElement)
    await expect(box).toHaveAttribute('aria-busy', 'true')
    await expect(button(canvasElement, copy.cancel)).toBeDisabled()
    await expect(button(canvasElement, /Delete 2 orders/)).toHaveAttribute('aria-busy', 'true')
    await userEvent.keyboard('{Escape}')
    await expect(dialog(canvasElement)).toBeInTheDocument()
  },
})

/** Kalka "Error": the delete failed. The message is announced and both buttons work again. */
export const ErrorMessage = meta.story({
  args: { defaultOpen: true, phase: 'error' },
  play: async ({ canvasElement }) => {
    await expect(within(dialog(canvasElement)).getByRole('alert')).toHaveTextContent(copy.error)
    await expect(button(canvasElement, copy.cancel)).toBeEnabled()
  },
})

/** Kalka "Mobile" (375 px): the buttons stack full width, the action on top. */
export const Mobile = meta.story({
  args: { defaultOpen: true, frame: 'mobile' },
  parameters: { docs: { story: { inline: false, height: '720px' } } },
  play: async ({ canvasElement }) => {
    const action = button(canvasElement, copy.confirm).getBoundingClientRect()
    const cancel = button(canvasElement, copy.cancel).getBoundingClientRect()
    await expect(action.bottom).toBeLessThanOrEqual(cancel.top)
    await expect(action.width).toBe(cancel.width)
    await expect(dialog(canvasElement).getBoundingClientRect().width).toBe(343)
  },
})

/** Open, in dark mode: the darker scrim over the dark canvas. */
export const Dark = meta.story({ args: { defaultOpen: true }, globals: { theme: 'dark' } })

/**
 * Keyboard only: open, Tab to the action, Enter. The delete runs, the dialog closes and focus goes
 * back to the trigger.
 */
export const ConfirmsWithKeyboard = meta.story({
  args: { delay: 300 },
  play: async ({ canvasElement, args }) => {
    const trigger = button(canvasElement, copy.trigger)
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(button(canvasElement, copy.cancel)).toHaveFocus())
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(args.onConfirm).toHaveBeenCalledTimes(1)
    await expect(dialog(canvasElement)).toHaveAttribute('aria-busy', 'true')
    await waitFor(() => expect(within(canvasElement).queryByRole('alertdialog')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
})

/** Tab stays inside the dialog: from the action it wraps back to Cancel. */
export const TrapsFocus = meta.story({
  args: { defaultOpen: true },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(button(canvasElement, copy.cancel)).toHaveFocus())
    await userEvent.tab()
    await userEvent.tab()
    await expect(button(canvasElement, copy.cancel)).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(button(canvasElement, copy.confirm)).toHaveFocus()
  },
})

/** Clicking the scrim doesn't close it: a destructive choice needs a deliberate answer. */
export const IgnoresScrimClick = meta.story({
  args: { defaultOpen: true },
  play: async ({ canvasElement, args }) => {
    const overlay = canvasElement.querySelector<HTMLElement>('[data-slot="alert-dialog-overlay"]')!
    await userEvent.click(overlay, { pointerEventsCheck: 0 })
    await expect(dialog(canvasElement)).toBeInTheDocument()
    await expect(args.onOpenChange).not.toHaveBeenCalled()
  },
})

/** Cancel closes it without deleting anything. */
export const Cancels = meta.story({
  args: { defaultOpen: true },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(button(canvasElement, copy.cancel))
    await waitFor(() => expect(within(canvasElement).queryByRole('alertdialog')).toBeNull())
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    await expect(args.onConfirm).not.toHaveBeenCalled()
  },
})

/** The delete fails: the error appears, the action is ready to try again, nothing closes. */
export const FailsThenShowsError = meta.story({
  args: { defaultOpen: true, outcome: 'error', delay: 300 },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(button(canvasElement, copy.confirm))
    await expect(args.onConfirm).toHaveBeenCalledTimes(1)
    const alert = await within(canvasElement).findByRole('alert')
    await expect(alert).toHaveTextContent(copy.error)
    await expect(button(canvasElement, copy.confirm)).not.toHaveAttribute('aria-busy')
    await expect(dialog(canvasElement)).toBeInTheDocument()
  },
})
