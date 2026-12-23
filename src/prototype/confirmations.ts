/**
 * Copy for AlertDialog stories, from the Kalka AlertDialog frames: deleting the two orders picked
 * in the DataTable selection. The title asks the question, the description names what is lost,
 * and the action repeats the verb and the count, so it still makes sense read on its own.
 */
export const deleteOrdersConfirmation = {
  trigger: 'Delete selected',
  title: 'Delete 2 purchase orders?',
  description: "PO-20417 and PO-20415 will be deleted for everyone. This can't be undone.",
  confirm: 'Delete 2 orders',
  cancel: 'Cancel',
  error: "Couldn't delete the orders. Check your connection, then try again.",
}
