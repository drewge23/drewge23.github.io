import assert from 'node:assert/strict'
import { test } from 'node:test'
import { everyone, LEVELS as COINS, name, shows, weigh, type Suspect } from '../src/games/coins.ts'
import { fewest, LEVELS as JUGS, pour } from '../src/games/jugs.ts'

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
/** Can the fake always be named with this many weighings? `real` = coins known to be good. */
function solvable(suspects: Suspect[], weighings: number, coins: number): boolean {
  if (new Set(suspects.map((s) => s.coin)).size <= 1) return true
  if (!weighings || suspects.length > 3 ** weighings) return false
  const low = [...new Set(suspects.map((s) => s.coin))], real = range(coins).filter((c) => !low.includes(c))
  // every suspect goes left, right or stays; real coins even the sides out
  for (let code = 0; code < 3 ** low.length; code++) {
    const where = low.map((_, i) => Math.floor(code / 3 ** i) % 3)
    const left = low.filter((_, i) => where[i] === 1), right = low.filter((_, i) => where[i] === 2)
    const gap = left.length - right.length
    if (gap < 0 || gap > real.length || !left.length) continue
    right.push(...real.slice(0, gap))
    const parts = (['left', 'right', 'even'] as const).map((r) => suspects.filter((s) => shows(s, left, right) === r))
    if (parts.every((p) => p.length <= 3 ** (weighings - 1)) && parts.every((p) => solvable(p, weighings - 1, coins))) return true
  }
  return false
}

test('coins: every level can be solved, and not with one weighing less', () => {
  const [nine, twelve] = COINS
  assert.ok(solvable(everyone(nine), nine.weighings, 9))
  assert.ok(!solvable(everyone(nine), nine.weighings - 1, 9))
  for (const side of [1, 2, 3, 4]) assert.ok(weigh(everyone(twelve), range(side), range(2 * side).slice(side)).suspects.length >= 8)
  for (const r of ['left', 'right', 'even'] as const) {
    const after = everyone(twelve).filter((s) => shows(s, [1, 2, 3, 4], [5, 6, 7, 8]) === r)
    assert.ok(solvable(after, 2, 12), r)
    assert.ok(!solvable(after, 1, 12), r)
  }
})
test('coins: the answer is honest, never the lucky one, and a guess does not count', () => {
  const all = everyone(COINS[0])
  const first = weigh(all, [1], [2])
  assert.equal(first.result, 'even')
  assert.equal(first.suspects.length, 7)
  assert.equal(name(first.suspects, 3).right, false)
  assert.notEqual(name(first.suspects, 3).fake.coin, 3)
  assert.equal(name([{ coin: 4, heavy: true }, { coin: 4, heavy: false }], 4).right, true)
})
test('jugs: water is never lost, and every level can be done', () => {
  assert.deepEqual(pour([5, 3], [5, 0], 0, 1), [2, 3])
  assert.deepEqual(pour([5, 3], [2, 3], 1, 0), [5, 0])
  assert.deepEqual(pour([5, 3], [2, 3], 0, 0), [2, 3])
  assert.deepEqual(JUGS.map(fewest), [6, 8, 7])
})
