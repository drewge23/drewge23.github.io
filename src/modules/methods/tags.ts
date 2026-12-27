import type { L } from '../../core/i18n'

/** Tags with a translation. Anything else Andrei types becomes a tag too, shown the way it is typed. */
export const TAGS: Record<string, L> = {
  calm: { en: 'Calm', ru: 'Спокойствие' },
  Happiness: { en: 'Happiness', ru: 'Счастье' },
  feelings: { en: 'Emotions', ru: 'Эмоции' },
  focus: { en: 'Focus', ru: 'Внимание' },
  sleep: { en: 'Sleep', ru: 'Сон' },
  body: { en: 'Body', ru: 'Тело' },
  habits: { en: 'Habits', ru: 'Привычки' },
  people: { en: 'Relationships', ru: 'Отношения' },
}
export const nameOf = (tag: string): L => TAGS[tag] ?? { en: tag, ru: tag }

/** One tag. A known one is recognised in any language, one already in use in any case. */
export function readTag(typed: string, used: string[] = []): string {
  const word = typed.trim(), same = (s: string | undefined) => s?.toLowerCase() === word.toLowerCase()
  return Object.keys(TAGS).find((k) => same(k) || Object.values(TAGS[k]).some(same)) ?? used.find(same) ?? word
}
