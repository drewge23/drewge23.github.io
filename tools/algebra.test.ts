import assert from 'node:assert/strict'
import { test } from 'node:test'
import { check, PROBLEMS, read } from '../src/games/algebra.ts'

const { sqrt, abs, SQRT2 } = Math
const near = (a: number, b: number) => abs(a - b) < 1e-9
const of = (id: string) => PROBLEMS.find((p) => p.id === id)!

test('algebra: five problems, and the answers are true', () => {
  assert.equal(PROBLEMS.length, 5)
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
  for (const s of ['3/2', '1.5', '1,5', 'x = 3/2', ' 1.50 ']) assert.equal(read(s), 1.5, s)
  for (const s of ['4096', '4,096', '2^12', '2 ^ 12', '8^4']) assert.equal(read(s), 4096, s)
  for (const s of ['√2', 'sqrt(2)', 'sqrt 2']) assert.equal(read(s), SQRT2, s)
  assert.equal(read('−2'), -2)
  for (const s of ['', 'two', '±2', '1/0', '.', '2x', '1.2.3']) assert.equal(read(s), null, s)
})

test('algebra: near misses get a reply of their own', () => {
  assert.ok(check(of('iit'), -2).near && check(of('iit'), 1.41).near && check(of('aime'), 720).near)
  assert.deepEqual(check(of('imo'), 1), { right: false, near: undefined })
  assert.equal(check(of('sat'), 4096).right, true)
})
