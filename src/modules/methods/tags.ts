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
  meditation: { en: 'Meditations', ru: 'Медитации' },
  compassion: { en: 'Compassion and empathy', ru: 'Сострадание и эмпатия' },
}
export const nameOf = (tag: string): L => TAGS[tag] ?? { en: tag, ru: tag }

/** "Тело, focus, My tag" → body, focus, My tag. Known ones are recognised in any language, ones already in use in any case. */
export function readTags(typed: string, used: string[] = []): string[] {
  const read = (word: string) => {
    const same = (s: string | undefined) => s?.toLowerCase() === word.toLowerCase()
    return Object.keys(TAGS).find((k) => same(k) || Object.values(TAGS[k]).some(same)) ?? used.find(same) ?? word
  }
  const out: string[] = []
  for (const tag of typed.split(',').map((w) => w.trim()).filter(Boolean).map(read))
    if (!out.some((x) => x.toLowerCase() === tag.toLowerCase())) out.push(tag)
  return out
}
