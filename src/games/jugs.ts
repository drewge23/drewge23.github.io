/** Measuring water with jugs that have no marks. `tap` = jugs can be filled and emptied; otherwise only poured into each other. */
export type Level = { sizes: number[]; start: number[]; tap: boolean; /** Litres in any one jug, or the exact amount in every jug. */ goal: number | number[] }
export const LEVELS: Level[] = [
  { sizes: [5, 3], start: [0, 0], tap: true, goal: 4 },
  { sizes: [9, 4], start: [0, 0], tap: true, goal: 6 },
  { sizes: [8, 5, 3], start: [8, 0, 0], tap: false, goal: [4, 4, 0] },
]

export const pour = (sizes: number[], water: number[], from: number, to: number): number[] => {
  const n = from === to ? 0 : Math.min(water[from], sizes[to] - water[to])
  return water.map((w, i) => (n && i === from ? w - n : n && i === to ? w + n : w))
}
export const set = (water: number[], jug: number, litres: number) => water.map((w, i) => (i === jug ? litres : w))
export const reached = ({ goal }: Level, water: number[]) => (typeof goal === 'number' ? water.includes(goal) : goal.every((g, i) => g === water[i]))

/** Fewest moves to the goal. */
export function fewest(level: Level): number {
  const { sizes, start, tap } = level
  const seen = new Map([[String(start), 0]]), queue = [start]
  for (const water of queue) {
    const moves = seen.get(String(water))!
    if (reached(level, water)) return moves
    const next = sizes.flatMap((size, i) => [...sizes.map((_, to) => pour(sizes, water, i, to)), ...(tap ? [set(water, i, size), set(water, i, 0)] : [])])
    for (const w of next) if (!seen.has(String(w))) { seen.set(String(w), moves + 1); queue.push(w) }
  }
  return Infinity
}
