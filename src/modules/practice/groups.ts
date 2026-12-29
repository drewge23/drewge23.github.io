import type { Exercise, Group } from '../../content/site'
import type { L } from '../../core/i18n'

/** The tags of the "Exercises & books" tab, in this order. The id is also the address: /exercises#math. */
export const GROUPS: { id: Group; label: L; color: string }[] = [
  { id: 'chess', label: { en: 'Chess', ru: 'Шахматы' }, color: 'var(--purple)' },
  { id: 'math', label: { en: 'Math', ru: 'Математика' }, color: 'var(--yellow)' },
  { id: 'languages', label: { en: 'Languages', ru: 'Языки' }, color: 'var(--mint)' },
  { id: 'code', label: { en: 'Code', ru: 'Код' }, color: 'var(--orange)' },
  { id: 'books', label: { en: 'Books', ru: 'Книги' }, color: 'var(--pink)' },
]
/** Where an exercise lives. */
export const groupOf = (e: Exercise): Group => GROUPS.find((g) => g.id === e.group)?.id ?? 'chess'
