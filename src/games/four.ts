/** "Make 24": four numbers, each used once, whole numbers all the way. */
export const TARGET = 24
export const SIGNS = ['+', '−', '×', '÷'] as const
export type Sign = (typeof SIGNS)[number]

/** null = doesn't divide evenly. */
export function count(a: number, sign: Sign, b: number): number | null {
  if (sign === '+') return a + b
  if (sign === '−') return a - b
  if (sign === '×') return a * b
  return b !== 0 && a % b === 0 ? a / b : null
}
type Part = { value: number; how: string; plain: boolean }
/** One way to get there, written out, or null. */
export function solve(numbers: number[]): string | null {
  const search = (parts: Part[]): string | null => {
    if (parts.length === 1) return parts[0].value === TARGET ? parts[0].how : null
    for (const a of parts) for (const b of parts) {
      if (a === b) continue
      const rest = parts.filter((p) => p !== a && p !== b)
      for (const sign of SIGNS) {
        const value = count(a.value, sign, b.value)
        if (value === null || value < 0) continue
        const own = (p: Part) => (p.plain ? p.how : `(${p.how})`)
        const found = search([...rest, { value, how: `${own(a)} ${sign} ${own(b)}`, plain: false }])
        if (found) return found
      }
    }
    return null
  }
  return search(numbers.map((n) => ({ value: n, how: String(n), plain: true })))
}
/** Easy sets come first: small numbers, and plenty of ways to do it. */
export const EASY = [[1, 2, 3, 4], [4, 6, 1, 1], [2, 2, 6, 1], [3, 8, 5, 5], [6, 6, 6, 6]]
export function deal(round: number, random = Math.random): number[] {
  if (round < EASY.length) return EASY[round]
  for (;;) {
    const four = Array.from({ length: 4 }, () => 1 + Math.floor(random() * 9))
    if (solve(four)) return four
  }
}
