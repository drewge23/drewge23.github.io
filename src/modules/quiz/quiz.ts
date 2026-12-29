/** The two questionnaires: how they are counted. Their wording is in TEXTS (`happy.items`, `fit.items`), one per line. */

/** Statements of the happiness questionnaire that say something sad (1 = the first): agreeing with them lowers the score. */
export const REVERSED = [1, 5, 6, 10, 13, 14, 19, 23, 24, 27, 28, 29]
export const STATEMENTS = 29
/** Things to do; each is rated for every reason in REASONS. */
export const THINGS = 12
/** The first three count for a thing, the last two against it. */
export const REASONS = 5
export const TOP = 4

export type Kind = 'happy' | 'fit'
export type Result = { id: string; at: string } & ({ kind: 'happy'; score: number } | { kind: 'fit'; scores: number[] })

/** How many answers each one needs. */
export const SIZE: Record<Kind, number> = { happy: STATEMENTS, fit: THINGS * REASONS }
export const blank = (kind: Kind): number[] => Array<number>(SIZE[kind]).fill(0)
/** Position of the first missing answer, or -1. */
export const nextGap = (answers: number[]) => answers.indexOf(0)

/** The average of 29 answers from 1 to 6, with the sad statements turned round. */
export const happiness = (answers: number[]) =>
  answers.reduce((sum, a, i) => sum + (REVERSED.includes(i + 1) ? 7 - a : a), 0) / answers.length

/** For every thing: (natural + enjoy + value) / 3 − (guilt + situation) / 2, so from −6 to 6. */
export const fits = (answers: number[]) =>
  Array.from({ length: THINGS }, (_, i) => {
    const [natural, enjoy, value, guilt, situation] = answers.slice(i * REASONS)
    return (natural + enjoy + value) / 3 - (guilt + situation) / 2
  })
/** Numbers of the things, the best fit first; equal ones keep their order. */
export const ranked = (scores: number[]) => scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a])

export const linesOf = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)
/** An edited list with a line missing would shift every answer, so then the original is used. */
export const listOf = (text: string, original: string, count: number) => {
  const lines = linesOf(text)
  return lines.length === count ? lines : linesOf(original)
}
/** "Name: what it means" */
export const thing = (line: string) => {
  const [name, ...rest] = line.split(':'), about = rest.join(':').trim()
  return { name: name.trim(), about: about.charAt(0).toUpperCase() + about.slice(1) }
}
