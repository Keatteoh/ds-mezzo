import * as React from "react"

import type { ToastAction, ToastTone } from "./toast"

/** What `toast()` takes: the same content as a `Toast`, minus the open state. */
type ToastOptions = {
  /** Reuse an id to update a toast in place instead of adding another. */
  id?: string
  tone?: ToastTone
  title: React.ReactNode
  description?: React.ReactNode
  action?: ToastAction
  /** In ms. Defaults to the Toaster's duration; Danger stays until it is dismissed. */
  duration?: number
  closeLabel?: string
}

type ToastRecord = ToastOptions & { id: string; open: boolean }

/** At most this many toasts are open at once; a new one closes the oldest. */
const MAX_VISIBLE_TOASTS = 3

/**
 * How long a closed toast stays in the list, so its exit animation can finish before it
 * unmounts. Comfortably longer than --mz-duration-fast.
 */
const REMOVE_DELAY = 1000

let records: ToastRecord[] = []
let nextId = 0
const listeners = new Set<() => void>()
const removalTimers = new Map<string, ReturnType<typeof setTimeout>>()

function setRecords(next: ToastRecord[]) {
  records = next
  listeners.forEach((listener) => listener())
}

function scheduleRemoval(id: string) {
  clearTimeout(removalTimers.get(id))
  removalTimers.set(
    id,
    setTimeout(() => {
      removalTimers.delete(id)
      setRecords(records.filter((record) => record.id !== id))
    }, REMOVE_DELAY)
  )
}

/** Close the given toasts; they animate out, then leave the list. */
function close(ids: Set<string>) {
  if (ids.size === 0) return
  setRecords(records.map((record) => (ids.has(record.id) ? { ...record, open: false } : record)))
  ids.forEach(scheduleRemoval)
}

/**
 * Show a toast from anywhere: an event handler, an effect, a helper outside React. The page needs
 * one `<Toaster />`; nothing else holds state. Returns the toast's id.
 *
 * @example toast({ tone: "success", title: "PO-20417 approved", action: { label: "Undo", altText: "…", onClick: undo } })
 */
function toast(options: ToastOptions): string {
  const id = options.id ?? `toast-${++nextId}`
  const record: ToastRecord = { ...options, id, open: true }
  clearTimeout(removalTimers.get(id))
  removalTimers.delete(id)

  const existing = records.findIndex((item) => item.id === id)
  if (existing !== -1) {
    // Same id: update in place, keeping its place in the stack.
    setRecords(records.map((item, index) => (index === existing ? record : item)))
    return id
  }

  setRecords([...records, record])
  // Over the cap: close the oldest open toasts first.
  const open = records.filter((item) => item.open)
  close(new Set(open.slice(0, Math.max(0, open.length - MAX_VISIBLE_TOASTS)).map((item) => item.id)))
  return id
}

/** Close one toast by id, or every open toast when no id is given. */
toast.dismiss = (id?: string) => {
  close(new Set(records.filter((record) => record.open && (id === undefined || record.id === id)).map((r) => r.id)))
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
const getSnapshot = () => records

/** The toasts in the list, oldest first, including ones that are animating out. Used by Toaster. */
function useToastRecords() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export { MAX_VISIBLE_TOASTS, toast, useToastRecords }
export type { ToastOptions, ToastRecord }
