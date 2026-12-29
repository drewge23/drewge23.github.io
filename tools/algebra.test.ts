import assert from 'node:assert/strict'
import { test } from 'node:test'
import { check, PROBLEMS, read } from '../src/games/algebra.ts'

const { sqrt, abs, SQRT2 } = Math
const near = (a: number, b: number) => abs(a - b) < 1e-9
const of = (id: string) => PROBLEMS.find((p) => p.id === id)!

test('algebra: fifteen problems, and the answers are true', () => {
  assert.equal(PROBLEMS.length, 15)
  assert.equal(new Set(PROBLEMS.map((p) => p.id)).size, 15)
  const zero: Record<string, (x: number) => number> = {
    plus: (x) => x + 7 - 12,
    'two-steps': (x) => 3 * x - 4 - 17,
    'both-sides': (x) => 7 * x - 5 - (3 * x + 19),
    rhind: (x) => x + x / 7 - 19,
    diophantus: (x) => x / 6 + x / 12 + x / 7 + 5 + x / 2 + 4 - x,
    sunzi: (y) => 2 * (35 - y) + 4 * y - 94,
    quadratic: (x) => x * x - 5 * x + 6,
    khwarizmi: (x) => x * x + 10 * x - 39,
    powers: (x) => 4 ** x - 32,
    bees: (x) => sqrt(x / 2) + (8 * x) / 9 + 2 - x,
  }
  for (const [id, f] of Object.entries(zero)) assert.ok(near(f(of(id).answer), 0), id)
  assert.equal(zero.quadratic(2), 0)
  assert.equal(zero.khwarizmi(-13), 0)
  for (const x of [0, 4, 5.5]) assert.ok(near(8 ** x / 2 ** (3 * x - 12) / of('sat').answer, 1))
  const c = of('cardano').answer
  assert.equal(c ** 3 + 6 * c, 20)
  const roots = [-9 + sqrt(61), -9 - sqrt(61)]
  for (const x of roots) assert.ok(near(x * x + 18 * x + 30, 2 * sqrt(x * x + 18 * x + 45)))
  assert.ok(near(roots[0] * roots[1], of('aime').answer))
  const iit = (x: number) => (5 + 2 * sqrt(6)) ** (x * x - 3) + (5 - 2 * sqrt(6)) ** (x * x - 3)
  for (const x of [2, -2, SQRT2, -SQRT2]) assert.ok(abs(iit(x) - 10) < 1e-8)
  assert.equal(of('iit').answer, 2)
  const x = of('imo').answer
  assert.ok(near(sqrt(x + sqrt(2 * x - 1)) + sqrt(x - sqrt(2 * x - 1)), 2))
})

test('algebra: an answer can be written in different ways', () => {
  for (const s of ['3/2', '1.5', '1,5', 'x = 3/2', ' 1.50 ']) assert.deepEqual(read(s), [1.5], s)
  for (const s of ['4096', '2^12', '2 ^ 12', '8^4']) assert.deepEqual(read(s), [4096], s)
  assert.ok(check(of('sat'), read('4,096')).right && check(of('rhind'), read('16,625')).right && check(of('rhind'), read('133/8')).right)
  for (const s of ['√2', 'sqrt(2)', 'sqrt 2']) assert.deepEqual(read(s), [SQRT2], s)
  assert.deepEqual(read('−2'), [-2])
  for (const s of ['', 'two', '±2', '1/0', '.', '2x', '1.2.3']) assert.deepEqual(read(s), [], s)
})

test('algebra: near misses get a reply of their own', () => {
  assert.ok(check(of('iit'), [-2]).near && check(of('iit'), [1.41]).near && check(of('aime'), [720]).near)
  assert.deepEqual(check(of('imo'), [1]), { right: false, near: undefined })
  assert.equal(check(of('sat'), [4096]).right, true)
})
