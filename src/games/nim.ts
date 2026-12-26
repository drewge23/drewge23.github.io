/** Rows of stones: take any number from one row; whoever takes the last stone wins. */
export type Take = { row: number; n: number }
export const START = [3, 4, 5]
/** 0 = whoever moves now loses against a perfect player. */
export const balance = (rows: number[]) => rows.reduce((a, b) => a ^ b, 0)
/** The move that wins, or, if there is none, one stone from the longest row. */
export function best(rows: number[]): Take {
  const x = balance(rows)
  const row = x ? rows.findIndex((n) => (n ^ x) < n) : rows.indexOf(Math.max(...rows))
  return { row, n: x ? rows[row] - (rows[row] ^ x) : 1 }
}
export function anyTake(rows: number[], random = Math.random): Take {
  const full = rows.flatMap((n, row) => (n ? [row] : [])), row = full[Math.floor(random() * full.length)]
  return { row, n: 1 + Math.floor(random() * rows[row]) }
}
export const take = (rows: number[], t: Take) => rows.map((n, i) => (i === t.row ? n - t.n : n))
export const over = (rows: number[]) => rows.every((n) => !n)
