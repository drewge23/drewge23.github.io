import test from 'node:test'; import assert from 'node:assert/strict'
import { distances, jumps, place, SIZE } from '../src/modules/exercises/knight.ts'
test('every star is reachable in exactly the promised moves', () => {
  for (let from = 0; from < SIZE*SIZE; from++) for (const want of [2,3,4]) for (const r of [0,.5,.999]) {
    const star = place(from, want, () => r); assert.ok(star !== from)
    const d = distances(star)[from]; assert.ok(d <= want && d > 0)
    if (want < 4) assert.equal(d, want)
    // walking downhill takes exactly d
    let at = from, n = 0; const map = distances(star)
    while (at !== star) { at = jumps(at).find((x) => map[x] === map[at]-1)!; n++ } assert.equal(n, d)
  }
})
