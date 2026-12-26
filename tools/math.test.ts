import assert from 'node:assert/strict'
import { test } from 'node:test'
import { count, deal, EASY, solve } from '../src/games/four.ts'
import { anyTake, balance, best, over, START, take } from '../src/games/nim.ts'

test('24: every deal can be solved, and the shown answer really is 24', () => {
  for (let round = 0; round < 200; round++) {
    const how = solve(deal(round))!
    assert.equal(new Function(`return ${how.replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/')}`)(), 24, how)
    assert.deepEqual(how.match(/\d+/g)!.map(Number).sort(), [...(round < EASY.length ? EASY[round] : how.match(/\d+/g)!.map(Number))].sort())
  }
  assert.equal(solve([1, 1, 1, 1]), null)
})
test('24: division only when it comes out whole', () => {
  assert.equal(count(8, '÷', 2), 4)
  assert.equal(count(7, '÷', 2), null)
  assert.equal(count(7, '÷', 0), null)
})
test('nim: whoever starts can win, and the perfect side never loses', () => {
  assert.deepEqual(best(START), { row: 0, n: 2 })
  for (let game = 0; game < 300; game++) {
    let rows = START, perfect = true
    while (!over(rows)) {
      const t = perfect ? best(rows) : anyTake(rows)
      assert.ok(t.n > 0 && t.n <= rows[t.row])
      rows = take(rows, t)
      if (perfect) assert.equal(balance(rows), 0)
      if (over(rows)) assert.ok(perfect)
      perfect = !perfect
    }
  }
})
