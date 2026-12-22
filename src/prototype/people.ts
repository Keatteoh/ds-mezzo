import miraOkafor from './images/mira-okafor.jpg'
import tomasReyes from './images/tomas-reyes.jpg'
import hanaLindqvist from './images/hana-lindqvist.jpg'

/**
 * Sample people for Avatar stories. The photos are randomuser.me portraits (free to use for
 * mock-ups), kept in ./images so the stories don't depend on that site; the names are invented
 * and don't belong to the people in them.
 */
export const people = [
  { name: 'Mira Okafor', initials: 'MO', imageUrl: miraOkafor },
  { name: 'Tomás Reyes', initials: 'TR', imageUrl: tomasReyes },
  { name: 'Hana Lindqvist', initials: 'HL', imageUrl: hanaLindqvist },
  { name: 'Dev Anand', initials: 'DA' },
]

/** Approvers on a purchase order: three shown, the rest counted. */
export const approvers = { shown: people.slice(0, 3), more: 4 }

/** A photo URL that fails, to show the initials fallback. */
export const brokenImageUrl = 'https://example.com/avatars/missing.jpg'
