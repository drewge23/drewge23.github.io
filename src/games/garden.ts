import { load, save } from '../core/storage.ts'

/** What a plant looks like follows from its number and when it was planted. */
export type Plant = { seed: number; day: string }
export const FULL = 60

export const garden = () => load<Plant[]>('garden', [])
export function grow(): Plant[] {
  const next = [...garden(), { seed: Math.floor(Math.random() * 1e6), day: new Date().toISOString().slice(0, 10) }].slice(-FULL)
  save('garden', next)
  return next
}
/** Numbers from 0 to 1 that are always the same for one seed. */
export function dice(seed: number) {
  let n = (seed * 7919 + 12345) % 2147483647 || 1
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
/** Places in the bed: the front row fills up first. x is a share of the width. */
export function place(i: number) {
  const ROWS = [7, 8, 9], all = ROWS.reduce((a, b) => a + b)
  const layer = Math.floor(i / all)
  // spreads out instead of filling from one side
  const spread = [0.5, 0.2, 0.8, 0.35, 0.65, 0.05, 0.95, 0.275, 0.725]
  let n = i % all, row = ROWS.length - 1
  while (n >= ROWS[row]) { n -= ROWS[row]; row-- }
  const r = dice(i + 1)
  return { x: 0.06 + 0.88 * Math.min(1, Math.max(0, spread[n] + (row % 2 ? 0.045 : 0) + (r() - 0.5) * 0.05 + layer * 0.03)), row }
}
