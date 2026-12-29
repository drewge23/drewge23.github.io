import type { L } from '../../core/i18n'

/** Tags with a translation. Anything else Andrei types becomes a tag too, shown the way it is typed. */
export const TAGS: Record<string, L> = {
  fiction: { en: 'Fiction', ru: 'Художественное' },
  myths: { en: 'Myths and epics', ru: 'Мифы и эпос' },
  spirit: { en: 'Religion and wisdom', ru: 'Религия и мудрость' },
  history: { en: 'History', ru: 'История' },
  science: { en: 'Science', ru: 'Наука' },
  'Self-help': { en: 'Self-help', ru: 'Саморазвитие' },
  psychology: { en: 'Psychology', ru: 'Психология' },
  health: { en: 'Health', ru: 'Здоровье' },
  words: { en: 'Words and speech', ru: 'Слово и речь' },
  chess: { en: 'Chess', ru: 'Шахматы' },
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
