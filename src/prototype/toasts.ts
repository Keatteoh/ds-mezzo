/**
 * Sample toast messages for Toast stories, from the Kalka Toast set. Each tone has a title, a
 * description and one action; `altText` says where else the action can be done, for screen
 * reader users who may not reach the toast before it closes.
 */
export const toastMessages = {
  neutral: {
    title: 'Order archived',
    description: 'You can find it in Archived orders.',
    action: { label: 'Undo', altText: 'Restore it from Archived orders' },
  },
  success: {
    title: 'Purchase order sent',
    description: 'Approvers get an email with a link to review it.',
    action: { label: 'View order', altText: 'Open it from Sent orders' },
  },
  warning: {
    title: 'Budget almost used',
    description: "This order uses most of what's left in the office budget.",
    action: { label: 'Review budget', altText: 'Open Budgets from the main menu' },
  },
  danger: {
    title: 'Order not sent',
    description: "We couldn't reach the server. Your changes are saved as a draft.",
    action: { label: 'Try again', altText: 'Send it again from Drafts' },
  },
  info: {
    title: 'Approval requested',
    description: 'Mira Okafor gets an email to review this order.',
    action: { label: 'View request', altText: 'Open it from Approvals' },
  },
  /** The approval confirmation from the toast() example, with Undo. */
  approved: {
    title: 'PO-20417 approved',
    description: 'It moves to Approved orders.',
    action: { label: 'Undo', altText: 'Move it back from Approved orders' },
  },
  /** Shown by the nested Save button in the stories. */
  saved: { title: 'Changes saved' },
  /** A title is enough for a small confirmation. */
  titleOnly: { title: 'Link copied' },
  /** The longest copy a toast should carry: a short title and one sentence. */
  long: {
    title: 'Purchase order sent to 3 approvers',
    description:
      'Approvers get an email with a link to review it. You get a notification when each of them responds.',
  },
} as const

/** The order numbers the capped-stack story approves, one per click. */
export const ordersToApprove = ['PO-20417', 'PO-20416', 'PO-20415', 'PO-20414']

/** The button that sends the order in the interactive stories. */
export const toastTrigger = 'Send order'
