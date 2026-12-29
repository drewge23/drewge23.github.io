import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TEXTS } from '../src/content/site.ts'
import { blank, fits, happiness, linesOf, listOf, nextGap, ranked, REASONS, REVERSED, STATEMENTS, thing, THINGS } from '../src/modules/quiz/quiz.ts'

test('questionnaires: every language has all the lines, and every thing has a name and a description', () => {
  for (const lang of ['en', 'ru', 'he', 'fr'] as const) {
    assert.equal(new Set(linesOf(TEXTS['happy.items'][lang]!)).size, STATEMENTS)
    const things = linesOf(TEXTS['fit.items'][lang]!).map(thing)
    assert.equal(things.length, THINGS)
    assert.ok(things.every((x) => x.name && x.about))
  }
})
test('happiness: from 1 to 6, sad statements count the other way round', () => {
  const answer = (glad: number, sad: number) => blank('happy').map((_, i) => (REVERSED.includes(i + 1) ? sad : glad))
  assert.equal(REVERSED.length, 12)
  assert.equal(happiness(answer(6, 1)), 6)
  assert.equal(happiness(answer(1, 6)), 1)
  // "strongly agree" everywhere: 17 sixes and 12 ones
  assert.equal(happiness(answer(6, 6)), (17 * 6 + 12) / 29)
})
test('fit: own reasons count for a thing, pressure against it, and the best comes first', () => {
  const answers = Array.from({ length: THINGS }, (_, i) => (i === 7 ? [7, 7, 7, 1, 1] : i === 2 ? [1, 1, 1, 7, 7] : [4, 5, 6, 2, 3])).flat()
  const scores = fits(answers)
  assert.equal(scores[7], 6)
  assert.equal(scores[2], -6)
  assert.equal(scores[0], 2.5)
  const order = ranked(scores)
  assert.equal(order[0], 7)
  assert.equal(order.at(-1), 2)
  assert.deepEqual(order.slice(1, 4), [0, 1, 3])
})
test('questionnaires: a list with a missing line falls back, and an unfinished one goes on where it stopped', () => {
  assert.deepEqual(listOf('a\n\n b ', 'x\ny', 2), ['a', 'b'])
  assert.deepEqual(listOf('a', 'x\ny', 2), ['x', 'y'])
  const half = blank('fit').map((_, i) => (i < 7 ? 3 : 0))
  assert.equal(Math.floor(nextGap(half) / REASONS), 1)
})
