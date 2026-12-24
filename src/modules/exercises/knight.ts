export const SIZE = 6
const JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

export const jumps = (from: number): number[] =>
  JUMPS.map(([dx, dy]) => [(from % SIZE) + dx, Math.floor(from / SIZE) + dy])
    .filter(([x, y]) => x >= 0 && y >= 0 && x < SIZE && y < SIZE)
    .map(([x, y]) => y * SIZE + x)

/** Fewest knight moves from every square to `target`. */
export function distances(target: number): number[] {
  const out = Array<number>(SIZE * SIZE).fill(-1)
  out[target] = 0
  const queue = [target]
  for (const at of queue)
    for (const next of jumps(at))
      if (out[next] < 0) {
        out[next] = out[at] + 1
        queue.push(next)
      }
  return out
}

/** A star that takes `moves` jumps to reach (or as close to that as the board allows). */
export function place(from: number, moves: number, random = Math.random): number {
  const d = distances(from)
  const want = Math.min(moves, Math.max(...d))
  const options = d.flatMap((n, i) => (n === want ? [i] : []))
  return options[Math.floor(random() * options.length)]
}
