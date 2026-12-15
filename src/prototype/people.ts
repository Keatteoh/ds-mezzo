/**
 * Sample people for Avatar stories. The photos are randomuser.me portraits (free to use for
 * mock-ups); the names are invented and don't belong to the people in them.
 */
export const people = [
  { name: 'Mira Okafor', initials: 'MO', imageUrl: 'https://randomuser.me/api/portraits/women/44.jpg' },
  { name: 'Tomás Reyes', initials: 'TR', imageUrl: 'https://randomuser.me/api/portraits/men/32.jpg' },
  { name: 'Hana Lindqvist', initials: 'HL', imageUrl: 'https://randomuser.me/api/portraits/women/68.jpg' },
  { name: 'Dev Anand', initials: 'DA' },
]

/** Approvers on a purchase order: three shown, the rest counted. */
export const approvers = { shown: people.slice(0, 3), more: 4 }

/** A photo URL that fails, to show the initials fallback. */
export const brokenImageUrl = 'https://example.com/avatars/missing.jpg'
