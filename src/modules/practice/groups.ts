import type { Exercise, Group } from '../../content/site'
import type { L } from '../../core/i18n'

/** The tags of the "Exercises & books" tab, in this order. The id is also the address: /exercises#math. */
export const GROUPS: { id: Group; label: L; color: string }[] = [
  { id: 'chess', label: { en: 'Chess', ru: 'Шахматы', he: 'שחמט', fr: 'Échecs' }, color: 'var(--purple)' },
  { id: 'math', label: { en: 'Math', ru: 'Математика', he: 'מתמטיקה', fr: 'Maths' }, color: 'var(--yellow)' },
  { id: 'languages', label: { en: 'Languages', ru: 'Языки', he: 'שפות', fr: 'Langues' }, color: 'var(--mint)' },
  { id: 'code', label: { en: 'Code', ru: 'Код', he: 'קוד', fr: 'Code' }, color: 'var(--orange)' },
  { id: 'books', label: { en: 'Books', ru: 'Книги', he: 'ספרים', fr: 'Livres' }, color: 'var(--pink)' },
]
/** Where an exercise lives. */
export const groupOf = (e: Exercise): Group => GROUPS.find((g) => g.id === e.group)?.id ?? 'chess'
