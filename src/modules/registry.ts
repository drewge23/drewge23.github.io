import type { ComponentType } from 'react'
import type { L, Lang } from '../core/i18n'
import type { Content } from '../core/content'
import type { Role } from '../core/session'
import { Levels } from './levels/Levels'
import { Overview } from './overview/Overview'
import { Poems } from './poems/Poems'
import { Skills } from './skills/Skills'

/**
 * Every tab on the site is one entry here. To add a module: write a component,
 * add a line. Menu, colour, routing, privacy and XP follow from the entry.
 */
export type Module = {
  id: string
  path: string
  label: L
  /** Shorter name for the tab row. */
  short?: L
  color: string
  access: 'public' | 'owner'
  /** Only shown when the site is in one of these languages. */
  langs?: Lang[]
  Page?: ComponentType
  /** Visitors don't see a tab that has nothing in it. */
  empty?: (c: Content) => boolean
  /** Not built yet: which stage brings it, and what it will do. */
  stage?: number
  plan?: L
}

const pink = 'var(--pink)', yellow = 'var(--yellow)', mint = 'var(--mint)'
const blue = 'var(--blue)', purple = 'var(--purple)', orange = 'var(--orange)'

/** Tabs only Andrei sees. They exist on his own computer and are left out of the published site. */
const MINE: Module[] = [
  {
    id: 'photos', path: '/photos', color: pink, access: 'owner', stage: 5,
    label: { en: 'Photos', ru: 'Фото' },
    plan: { en: 'A private photo wall.', ru: 'Личная стена с фотографиями.' },
  },
  {
    id: 'achievements', path: '/achievements', color: yellow, access: 'owner', stage: 5,
    label: { en: 'Achievements', ru: 'Достижения' },
    plan: { en: 'A trophy shelf only you can see.', ru: 'Полка трофеев, которую вижу только я.' },
  },
  {
    id: 'projects', path: '/projects', color: blue, access: 'owner', stage: 5,
    label: { en: 'Projects', ru: 'Проекты' },
    plan: { en: 'Your projects with status and links.', ru: 'Мои проекты: статус и ссылки.' },
  },
  {
    id: 'birthdays', path: '/birthdays', color: mint, access: 'owner', stage: 3,
    label: { en: 'Birthdays', ru: 'Дни рождения' },
    plan: {
      en: 'Add a friend and a date. It also shows up in your calendar, for your eyes only.',
      ru: 'Добавить друга и дату. День рождения появится и в календаре, но видно его только мне.',
    },
  },
]

export const MODULES: Module[] = [
  { id: 'overview', path: '/', color: yellow, access: 'public', label: { en: 'Overview', ru: 'Обзор' }, Page: Overview },
  { id: 'skills', path: '/skills', color: mint, access: 'public', label: { en: 'Skills', ru: 'Навыки' }, Page: Skills, empty: (c) => !c.skills.length },
  { id: 'levels', path: '/levels', color: purple, access: 'public', label: { en: 'Levels', ru: 'Уровни' }, Page: Levels },
  {
    id: 'calendar', path: '/calendar', color: blue, access: 'public', stage: 3,
    label: { en: 'Calendar', ru: 'Календарь' },
    plan: {
      en: 'One week ahead, busy and free. Anyone who is logged in can ask for a meeting.',
      ru: 'Неделя вперёд: занято и свободно. После входа можно предложить встречу.',
    },
  },
  {
    id: 'mindfulness', path: '/mindfulness', color: pink, access: 'public', stage: 4,
    label: { en: 'Mindfulness group', ru: 'Группа осознанности' }, short: { en: 'Mindfulness', ru: 'Осознанность' },
    plan: { en: 'What the group is, when it meets and how to join.', ru: 'Что это за группа, когда встречи и как присоединиться.' },
  },
  {
    id: 'exercises', path: '/exercises', color: orange, access: 'public', stage: 4,
    label: { en: 'Exercises', ru: 'Упражнения' },
    plan: { en: 'A set of exercises to do right on the page. Finishing one gives XP.', ru: 'Упражнения, которые можно сделать прямо на странице. За каждое дают XP.' },
  },
  {
    id: 'records', path: '/records', color: yellow, access: 'public', stage: 4,
    label: { en: 'Guinness records', ru: 'Рекорды Гиннесса' }, short: { en: 'Records', ru: 'Рекорды' },
    plan: { en: 'The records, with proof and the story behind them.', ru: 'Рекорды, подтверждения и история каждого.' },
  },
  {
    id: 'education', path: '/education', color: blue, access: 'public', stage: 4,
    label: { en: 'Education', ru: 'Образование' },
    plan: { en: 'Schools, degrees and courses as a path you walk along.', ru: 'Учёба, дипломы и курсы в виде тропинки.' },
  },
  {
    id: 'books', path: '/books', color: mint, access: 'public', stage: 4,
    label: { en: 'Books', ru: 'Книги' },
    plan: { en: 'A shelf of recommended reading, with a line on why.', ru: 'Полка рекомендаций и пара слов, почему стоит читать.' },
  },
  {
    id: 'volunteering', path: '/volunteering', color: orange, access: 'public', stage: 4,
    label: { en: 'Volunteering & animals', ru: 'Волонтёрство и животные' }, short: { en: 'Volunteering', ru: 'Волонтёрство' },
    plan: { en: 'Volunteering and animal care experience.', ru: 'Опыт волонтёрства и ухода за животными.' },
  },
  {
    id: 'poems', path: '/poems', color: purple, access: 'public', langs: ['ru'],
    label: { en: 'Poems', ru: 'Стихи' }, Page: Poems, empty: (c) => !c.poems.length,
  },
  ...(import.meta.env.DEV ? MINE : []),
]

/** Tabs that aren't built yet are for planning, so visitors never see them. */
export const visibleModules = (role: Role, lang: Lang, shown: Content) =>
  MODULES.filter((m) => {
    if (m.langs && !m.langs.includes(lang)) return false
    return role === 'owner' || (m.access === 'public' && m.Page !== undefined && !m.empty?.(shown))
  })
