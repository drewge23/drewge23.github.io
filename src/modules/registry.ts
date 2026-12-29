import type { ComponentType } from 'react'
import type { L, Lang } from '../core/i18n'
import type { Content } from '../core/content'
import type { Role } from '../core/session'
import type { CursorId } from '../ui/cursors'
import { About } from './about/About'
import { Achievements } from './achievements/Achievements'
import { Birthdays } from './birthdays/Birthdays'
import { Mindfulness } from './mindfulness/Mindfulness'
import { Overview } from './overview/Overview'
import { Poems } from './poems/Poems'
import { Practice } from './practice/Practice'
import { Projects } from './projects/Projects'

/**
 * Every tab on the site is one entry here. To add a module: write a component,
 * add a line. Menu, colour, cursor, routing and privacy follow from the entry.
 */
export type Module = {
  id: string
  path: string
  label: L
  color: string
  /** Half the tabs have the arrow, half the ball. */
  cursor: CursorId
  access: 'public' | 'owner'
  /** Only shown when the site is in one of these languages. */
  langs?: Lang[]
  Page: ComponentType
  /** Visitors don't see a tab that has nothing in it. */
  empty?: (c: Content) => boolean
}

const pink = 'var(--pink)', yellow = 'var(--yellow)', mint = 'var(--mint)'
const blue = 'var(--blue)', purple = 'var(--purple)', orange = 'var(--orange)'

/** Tabs only Andrei sees. They exist on his own computer and are left out of the published site. */
const MINE: Module[] = import.meta.env.DEV ? [
  { id: 'projects', path: '/projects', color: blue, cursor: 'arrow', access: 'owner', label: { en: 'Projects', ru: 'Проекты' }, Page: Projects },
  { id: 'birthdays', path: '/birthdays', color: mint, cursor: 'ball', access: 'owner', label: { en: 'Birthdays', ru: 'Дни рождения' }, Page: Birthdays },
] : []

export const MODULES: Module[] = [
  { id: 'overview', path: '/', color: yellow, cursor: 'arrow', access: 'public', label: { en: 'Overview', ru: 'Обзор', he: 'ראשי', fr: 'Accueil' }, Page: Overview },
  { id: 'practice', path: '/exercises', color: orange, cursor: 'ball', access: 'public', label: { en: 'Exercises & books', ru: 'Упражнения и книги', he: 'תרגילים וספרים', fr: 'Exercices et livres' }, Page: Practice },
  { id: 'mindfulness', path: '/mindfulness', color: blue, cursor: 'arrow', access: 'public', label: { en: 'Mindfulness & well-being', ru: 'Осознанность и благополучие', he: 'מיינדפולנס ורווחה', fr: 'Pleine conscience et bien-être' }, Page: Mindfulness },
  { id: 'poems', path: '/poems', color: purple, cursor: 'ball', access: 'public', label: { en: 'Poetry', ru: 'Поэзия', he: 'שירה', fr: 'Poésie' }, Page: Poems },
  { id: 'about', path: '/about', color: pink, cursor: 'arrow', access: 'public', label: { en: 'About me', ru: 'Обо мне', he: 'קצת עליי', fr: 'À propos de moi' }, Page: About, empty: (c) => ![c.work, c.education, c.records, c.other, c.volunteering, c.photos].some((l) => l.length) },
  { id: 'achievements', path: '/achievements', color: mint, cursor: 'ball', access: 'public', label: { en: 'Achievements', ru: 'Достижения', he: 'הישגים', fr: 'Succès' }, Page: Achievements },
  ...MINE,
]
/** Old addresses, so links to them keep working. */
export const MOVED: Record<string, string> = {
  '/skills': '/', '/levels': '/achievements', '/books': '/exercises#books',
  '/photos': '/about', '/education': '/about', '/records': '/about', '/volunteering': '/about',
}

export const visibleModules = (role: Role, lang: Lang, shown: Content) =>
  MODULES.filter((m) => {
    if (m.langs && !m.langs.includes(lang)) return false
    return role === 'owner' || (m.access === 'public' && !m.empty?.(shown))
  })
