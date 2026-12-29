/** The list with one item moved by `step` places; at the ends it stays where it is. */
export function moved<T extends { id: string }>(all: T[], id: string, step: number): T[] {
  const from = all.findIndex((x) => x.id === id), to = from + step
  if (from < 0 || to < 0 || to >= all.length) return all
  const next = [...all]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
