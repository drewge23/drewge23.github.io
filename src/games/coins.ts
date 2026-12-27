/**
 * The fake coin. Nothing is decided beforehand: the site keeps every coin that can still be the fake one and
 * always gives the honest answer that helps least. So luck doesn't solve it, only a good way of weighing does.
 */
export type Suspect = { coin: number; heavy: boolean }
export type Result = 'left' | 'right' | 'even'
export type Level = { coins: number; weighings: number; /** Known to be lighter; otherwise it may be either. */ light: boolean }
export const LEVELS: Level[] = [{ coins: 9, weighings: 2, light: true }, { coins: 12, weighings: 3, light: false }]

export const everyone = ({ coins, light }: Level): Suspect[] =>
  Array.from({ length: coins }, (_, i) => i + 1).flatMap((coin) => [{ coin, heavy: false }, ...(light ? [] : [{ coin, heavy: true }])])

/** Which side goes down if this is the fake one. */
export const shows = (s: Suspect, left: number[], right: number[]): Result =>
  left.includes(s.coin) ? (s.heavy ? 'left' : 'right') : right.includes(s.coin) ? (s.heavy ? 'right' : 'left') : 'even'

export function weigh(suspects: Suspect[], left: number[], right: number[], random = Math.random): { result: Result; suspects: Suspect[] } {
  const answers = (['left', 'right', 'even'] as const).map((result) => ({ result, suspects: suspects.filter((s) => shows(s, left, right) === result) }))
  /** One coin left is no puzzle any more, even if nobody knows whether it is heavy or light. */
  const hard = (a: { suspects: Suspect[] }) => (new Set(a.suspects.map((s) => s.coin)).size > 1 ? a.suspects.length : a.suspects.length ? 1 : 0)
  const most = Math.max(...answers.map(hard)), worst = answers.filter((a) => hard(a) === most)
  return worst[Math.floor(random() * worst.length)]
}

/** The named coin is right only if it can't be any other; otherwise one of the others turns out to be it. */
export const name = (suspects: Suspect[], coin: number): { right: boolean; fake: Suspect } => {
  const other = suspects.find((s) => s.coin !== coin)
  return other ? { right: false, fake: other } : { right: true, fake: suspects[0] }
}
