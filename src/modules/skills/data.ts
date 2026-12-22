import type { L } from '../../core/i18n'

export type Area = 'mind' | 'making' | 'people' | 'nature'
export type Skill = {
  id: string
  kind: 'skill' | 'language'
  name: L
  /** Skills 1–5, languages 1–7 (A1…C2, native). */
  level: number
  area: Area
  visible: 'public' | 'private'
  /** The level is a placeholder nobody confirmed yet. */
  sample?: boolean
}

/** Area names are site texts (`area.mind` …), so they can be edited. */
export const AREAS: { id: Area; color: string }[] = [
  { id: 'mind', color: 'var(--purple)' },
  { id: 'making', color: 'var(--pink)' },
  { id: 'people', color: 'var(--yellow)' },
  { id: 'nature', color: 'var(--orange)' },
]

export const SKILL_LEVELS: L[] = [
  { en: 'Curious', ru: 'Любопытствую' },
  { en: 'Practising', ru: 'Практикую' },
  { en: 'Solid', ru: 'Уверенно' },
  { en: 'Strong', ru: 'Сильно' },
  { en: 'Could teach it', ru: 'Могу научить' },
]
export const LANGUAGE_LEVELS: L[] = [
  ...['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((c) => ({ en: c, ru: c })),
  { en: 'Native', ru: 'Родной' },
]
export const levelsFor = (kind: Skill['kind']) => (kind === 'language' ? LANGUAGE_LEVELS : SKILL_LEVELS)

const sample = (id: string, kind: Skill['kind'], en: string, ru: string, level: number, area: Area = 'mind', visible: Skill['visible'] = 'public'): Skill =>
  ({ id: 'sample-' + id, kind, name: { en, ru }, level, area, visible, sample: true })

/** Real names, made-up levels, so there is something to correct. Hidden from visitors until the level is set. */
export const SAMPLES: Skill[] = import.meta.env.DEV
  ? [
      sample('ru', 'language', 'Russian', 'Русский', 7),
      sample('en', 'language', 'English', 'Английский', 5),
      sample('he', 'language', 'Hebrew', 'Иврит', 3),
      sample('fr', 'language', 'French', 'Французский', 2),
      sample('chess', 'skill', 'Chess', 'Шахматы', 4, 'mind'),
      sample('physics', 'skill', 'Physics', 'Физика', 3, 'mind'),
      sample('linguistics', 'skill', 'Linguistics', 'Лингвистика', 4, 'mind'),
      sample('frontend', 'skill', 'Front-end development', 'Фронтенд-разработка', 4, 'making'),
      sample('react', 'skill', 'React', 'React', 4, 'making'),
      sample('poetry', 'skill', 'Writing poems', 'Стихи', 3, 'making'),
      sample('teaching', 'skill', 'Teaching', 'Преподавание', 5, 'people'),
      sample('mindfulness', 'skill', 'Mindfulness', 'Осознанность', 4, 'people'),
      sample('animals', 'skill', 'Animal care', 'Уход за животными', 4, 'nature'),
      sample('badminton', 'skill', 'Badminton', 'Бадминтон', 2, 'nature'),
      sample('shogi', 'skill', 'Shogi', 'Сёги', 1, 'mind', 'private'),
    ]
  : []
