import type { L } from '../core/i18n'

/** Starting content. Everything here can be changed on the site in "me" mode. */

export type Visibility = 'public' | 'private'

/** `[brackets]` get the coloured box, `{name}` is the name. */
export const TEXTS = {
  name: { en: 'Andrei', ru: 'Андрей' },
  'overview.title': { en: 'Hi, I’m [{name}]', ru: 'Привет, я [{name}]' },
  'overview.lead': {
    en: 'Part home page, part game. Some of the shapes around here are loose. Poke them.',
    ru: 'Наполовину сайт, наполовину игра. Фигуры вокруг плохо приклеены. Попробуй ткнуть.',
  },
  'overview.contacts': { en: 'Find me', ru: 'Где меня найти' },
  'overview.reviews': { en: 'What students say', ru: 'Что говорят ученики' },
  'calendar.title': { en: 'My week ahead', ru: 'Моя неделя' },
  'skills.title.visitor': { en: 'What I can [help you with]', ru: 'Чем я могу [помочь]' },
  'skills.title.me': { en: 'What I [can do]', ru: 'Что я [умею]' },
  'skills.languages': { en: 'Languages', ru: 'Языки' },
  'poems.title': { en: '[Poems]', ru: '[Стихи]' },
  'area.mind': { en: 'Mind', ru: 'Голова' },
  'area.making': { en: 'Making', ru: 'Создавать' },
  'area.people': { en: 'People', ru: 'Люди' },
  'area.nature': { en: 'Animals & body', ru: 'Животные и тело' },
} satisfies Record<string, L>
export type TextId = keyof typeof TEXTS

export type Contact = { id: string; label: string; color: string; url: string | null; visible: Visibility }

/** No url yet = only shown in "me" mode, as a gap to fill. */
export const CONTACTS: Contact[] = [
  { id: 'telegram', label: 'Telegram', color: 'var(--blue)', url: 'https://t.me/ptiza_vorobei', visible: 'public' },
  { id: 'instagram', label: 'Instagram', color: 'var(--pink)', url: null, visible: 'public' },
  { id: 'linkedin', label: 'LinkedIn', color: 'var(--mint)', url: 'https://www.linkedin.com/in/drewge/', visible: 'public' },
  { id: 'chess', label: 'Chess.com', color: 'var(--yellow)', url: null, visible: 'public' },
  { id: 'github', label: 'GitHub', color: 'var(--purple)', url: 'https://github.com/drewge23', visible: 'public' },
  { id: 'email', label: 'Email', color: 'var(--orange)', url: null, visible: 'public' },
]

/** Real student reviews only, with their permission. */
export type Review = { id: string; text: L; author: string; about: L; visible: Visibility }

export type Poem = { id: string; title: string; text: string; date: string; visible: Visibility }
