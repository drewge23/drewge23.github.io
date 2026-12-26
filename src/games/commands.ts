/** The known command that is at most two typos away. */
export function closest(word: string, known: string[]): string | null {
  const far = (a: string, b: string) => {
    let line = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) {
      const next = [i]
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, line[j] + 1, line[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      line = next
    }
    return line[b.length]
  }
  const [best] = known.map((k) => ({ k, d: far(word, k) })).sort((a, b) => a.d - b.d)
  return best && best.d <= 2 && best.d < best.k.length - 1 ? best.k : null
}
