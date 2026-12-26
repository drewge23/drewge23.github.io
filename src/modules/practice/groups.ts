import type { Exercise, ExerciseKind, Group } from '../../content/site'
import type { L } from '../../core/i18n'

/** The tags of the "Exercises & books" tab, in this order. The id is also the address: /exercises#math. */
export const GROUPS: { id: Group; label: L; color: string }[] = [
  { id: 'chess', label: { en: 'Chess', ru: 'Шахматы' }, color: 'var(--purple)' },
  { id: 'math', label: { en: 'Math', ru: 'Математика' }, color: 'var(--yellow)' },
  { id: 'mind', label: { en: 'Mindfulness', ru: 'Осознанность' }, color: 'var(--mint)' },
  { id: 'body', label: { en: 'Breaks', ru: 'Перерывы' }, color: 'var(--orange)' },
  { id: 'books', label: { en: 'Books', ru: 'Книги' }, color: 'var(--pink)' },
]
const USUAL: Record<ExerciseKind, Group> = { knight: 'chess', breath: 'mind', senses: 'mind', timer: 'mind', steps: 'body' }
/** Where an exercise lives: where Andrei put it, otherwise by its kind. */
export const groupOf = (e: Exercise): Group => e.group ?? USUAL[e.kind]
