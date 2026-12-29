import type { L } from '../../core/i18n'

/** Tags with a translation. Anything else Andrei types becomes a tag too, shown the way it is typed. */
export const TAGS: Record<string, L> = {
  fiction: { en: 'Fiction', ru: 'Художественное', he: 'סיפורת', fr: 'Fiction' },
  myths: { en: 'Myths and epics', ru: 'Мифы и эпос', he: 'מיתוסים ואפוסים', fr: 'Mythes et épopées' },
  spirit: { en: 'Religion and wisdom', ru: 'Религия и мудрость', he: 'דת וחוכמה', fr: 'Religion et sagesse' },
  history: { en: 'History', ru: 'История', he: 'היסטוריה', fr: 'Histoire' },
  science: { en: 'Science', ru: 'Наука', he: 'מדע', fr: 'Science' },
  'Self-help': { en: 'Self-help', ru: 'Саморазвитие', he: 'התפתחות אישית', fr: 'Développement personnel' },
  psychology: { en: 'Psychology', ru: 'Психология', he: 'פסיכולוגיה', fr: 'Psychologie' },
  health: { en: 'Health', ru: 'Здоровье', he: 'בריאות', fr: 'Santé' },
  words: { en: 'Words and speech', ru: 'Слово и речь', he: 'מילים ודיבור', fr: 'Mots et parole' },
  chess: { en: 'Chess', ru: 'Шахматы', he: 'שחמט', fr: 'Échecs' },
}
export const nameOf = (tag: string): L => TAGS[tag] ?? { en: tag, ru: tag }

/** "Наука, fiction, My tag" → science, fiction, My tag. A known tag is recognised in any language. */
export function readTags(typed: string): string[] {
  const same = (a: string | undefined, b: string) => a?.toLowerCase() === b.toLowerCase()
  const out: string[] = []
  for (const word of typed.split(',').map((w) => w.trim()).filter(Boolean)) {
    const id = Object.keys(TAGS).find((k) => same(k, word) || Object.values(TAGS[k]).some((l) => same(l, word))) ?? word
    if (!out.some((x) => same(x, id))) out.push(id)
  }
  return out
}
/** Tags in use, the most common first. */
export function inUse(books: { tags?: string[] }[]): { tag: string; n: number }[] {
  const count = new Map<string, number>()
  for (const b of books) for (const tag of b.tags ?? []) count.set(tag, (count.get(tag) ?? 0) + 1)
  return [...count].map(([tag, n]) => ({ tag, n })).sort((a, b) => b.n - a.n)
}
