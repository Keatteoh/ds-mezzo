import { people } from './people'

/**
 * Sample purchase orders for DataTable stories: 46 orders, newest first. The first six match
 * the rows in the Kalka DataTable frames; the rest are made up from the lists below so paging,
 * sorting and selection have something to work on. Vendors, people and amounts are invented.
 */

type Status = 'draft' | 'in-review' | 'approved' | 'due-soon' | 'overdue' | 'scheduled'

const [mira, tomas, hana, dev] = people.map(({ name, initials }) => ({ name, initials }))

const designed = [
  { number: 'PO-20417', vendor: 'Northwind Field Supply', requester: mira, amount: 12480, status: 'in-review', date: '2026-12-18' },
  { number: 'PO-20416', vendor: 'Halden Office Co.', requester: tomas, amount: 1236.5, status: 'approved', date: '2026-12-17' },
  { number: 'PO-20415', vendor: 'Brightline Logistics', requester: hana, amount: 8900, status: 'scheduled', date: '2026-12-16' },
  { number: 'PO-20414', vendor: 'Kestrel Safety Gear', requester: dev, amount: 642.18, status: 'draft', date: '2026-12-15' },
  { number: 'PO-20413', vendor: 'Larchmont Print Works', requester: mira, amount: 3075, status: 'overdue', date: '2026-12-12' },
  { number: 'PO-20412', vendor: 'Orbit Cleaning Services', requester: tomas, amount: 2310, status: 'due-soon', date: '2026-12-10' },
] as const

const vendors = [
  'Fenwick Tool Hire',
  'Copperleaf Catering',
  'Saltmarsh IT Services',
  'Redwater Fleet Parts',
  'Granary Furniture',
  'Pinecrest Electrical',
  'Harbourline Couriers',
  'Ashby Workwear',
]
const requesters = [hana, dev, mira, tomas]
const statuses: Status[] = ['approved', 'in-review', 'draft', 'scheduled', 'approved', 'due-soon', 'approved', 'overdue']

/** The ISO date `days` days before `iso`. */
const earlier = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

const generated = Array.from({ length: 40 }, (_, index) => ({
  number: `PO-${20411 - index}`,
  vendor: vendors[index % vendors.length],
  requester: requesters[index % requesters.length],
  // Spread from about $180 to $24,000, with cents on some.
  amount: Math.round(((index * 7919) % 23800) * 100 + 18000 + (index % 3) * 45) / 100,
  status: statuses[index % statuses.length],
  date: earlier('2026-12-09', Math.floor(index * 1.5)),
}))

export const purchaseOrders = [...designed, ...generated].map((order) => ({
  ...order,
  id: order.number,
}))

/** The two rows selected in the Kalka Selection frames. */
export const selectedPurchaseOrderIds = ['PO-20417', 'PO-20415']
