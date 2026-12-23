/**
 * Copy for deleting purchase orders, from the Kalka AlertDialog frames. The title asks the
 * question, the description names what is lost, and the action repeats the verb and the count,
 * so it still makes sense read on its own.
 */
export function deleteOrdersCopy(numbers: string[]) {
  const one = numbers.length === 1
  const named = numbers.length === 2 ? `${numbers[0]} and ${numbers[1]}` : numbers.join(', ')
  return {
    title: one ? `Delete ${numbers[0]}?` : `Delete ${numbers.length} purchase orders?`,
    description: one
      ? "It will be deleted for everyone. This can't be undone."
      : numbers.length <= 3
        ? `${named} will be deleted for everyone. This can't be undone.`
        : `${numbers.length} purchase orders will be deleted for everyone. This can't be undone.`,
    confirm: one ? 'Delete order' : `Delete ${numbers.length} orders`,
    cancel: 'Cancel',
    error: `Couldn't delete the ${one ? 'order' : 'orders'}. Check your connection, then try again.`,
    /** The success toast. Undo is the only way back, so altText says what it does. */
    deleted: {
      title: one ? `${numbers[0]} deleted` : `${numbers.length} purchase orders deleted`,
      action: { label: 'Undo', altText: `Restore ${one ? numbers[0] : `the ${numbers.length} orders`}` },
    },
  }
}

/** The two orders picked in the DataTable selection, as drawn in the Kalka frames. */
export const deleteOrdersConfirmation = {
  trigger: 'Delete selected',
  ...deleteOrdersCopy(['PO-20417', 'PO-20415']),
}
