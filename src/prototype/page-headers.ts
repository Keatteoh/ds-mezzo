import { approvalStatuses } from './statuses'

/** Sample content for PageHeader stories, as in the Kalka PageHeader frames. */

/** The purchase orders list page. */
export const purchaseOrdersListHeader = {
  title: 'Purchase orders',
  breadcrumbs: [{ label: 'Procurement', href: '#procurement' }],
  description: 'Orders raised by your team, from draft to delivery.',
  primaryLabel: 'New PO',
}

/** One purchase order. The primary label is a placeholder until the page's real action is known. */
export const purchaseOrderDetailHeader = {
  title: 'PO-1042',
  breadcrumbs: [
    { label: 'Procurement', href: '#procurement' },
    { label: 'Purchase orders', href: '#purchase-orders' },
  ],
  status: approvalStatuses.success,
  description: 'Halden Office Co. · Requested by Tomás Reyes on 17 Dec 2026',
  primaryLabel: 'Button',
  secondaryLabels: { edit: 'Edit' },
  overflowLabels: { delete: 'Delete' },
}

/** Wraps to two lines at 1040 px. */
export const longPurchaseOrderTitle =
  'Office furniture for the Lisbon move: task chairs, sit-stand desks and storage'

/** Longer than two lines at 1040 px, so it truncates. */
export const veryLongPurchaseOrderTitle =
  'Office furniture for the Lisbon move: task chairs, sit-stand desks, storage, meeting room tables, acoustic panels and delivery to the third floor'
