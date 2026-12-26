import type { TextId } from '../../content/site'
import { flagsIn } from '../../games/earth.ts'
import { span } from '../about/years.ts'
import type { Content } from '../../core/content'

type Id = 'first' | 'three' | 'session' | 'subscribe' | 'group' | 'book' | 'shapes' | 'stack' | 'rally' | 'run' | 'globe' | 'defense' | 'poem' | 'mate' | 'garden' | 'feed' | 'coffee'
export type Achievement = {
  id: Id
  name: TextId
  how: TextId
  /** What counts towards it, and how many different ones it takes. */
  counts: string
  steps: number
  /** Happens away from the site, so visitors tick it themselves. */
  self?: boolean
  /** Can a visitor get it with what is published now? */
  open: (c: Content) => boolean
}
const make = (id: Id, counts: string, steps: number, open: Achievement['open'], self?: boolean): Achievement =>
  ({ id, name: `achievement.${id}`, how: `achievement.${id}.how`, counts, steps, open, self })

export const channels = (c: Content) => c.contacts.filter((x) => x.url && (x.id === 'telegram' || x.id === 'instagram'))

const stories = (c: Content) => [c.work, c.education, c.records, c.volunteering, c.other].flat()

export const ACHIEVEMENTS: Achievement[] = [
  make('first', 'exercise', 1, (c) => c.exercises.length > 0),
  make('three', 'exercise', 3, (c) => c.exercises.length > 2),
  make('session', 'session', 1, (c) => !!c.booking, true),
  make('subscribe', 'subscribe', 1, (c) => channels(c).length > 0, true),
  make('group', 'group', 1, (c) => c.meetings.length > 0, true),
  make('book', 'book', 1, (c) => c.books.length > 0, true),
  make('shapes', 'poke', 8, () => true),
  make('stack', 'stack', 1, () => true),
  make('rally', 'rally', 1, (c) => c.skills.some((p) => /badminton/i.test(p.name.en))),
  make('run', 'run', 1, (c) => stories(c).filter((s) => span(s.years)).length > 1),
  make('globe', 'globe', 1, (c) => stories(c).some((s) => flagsIn(s.title.en + s.place.en).length > 0)),
  make('defense', 'defense', 1, () => true),
  make('poem', 'poem', 1, () => true),
  make('mate', 'mate', 3, () => true),
  make('garden', 'garden', 3, (c) => c.meetings.length > 0),
  make('feed', 'feed', 5, () => true),
  make('coffee', 'coffee', 1, (c) => c.skills.some((p) => /develop/i.test(p.name.en))),
]
