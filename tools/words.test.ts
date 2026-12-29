import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SIX, starts, tidy, words } from '../src/games/words.ts'

test('words: sorted by kind, no word twice, poems join in Russian only', () => {
  for (const lang of ['en', 'ru', 'he', 'fr'] as const) {
    const all = Object.values(words(lang, ['Воробей на проводе, воробей'])).flat()
    assert.equal(new Set(all).size, all.length)
    for (const group of Object.values(words(lang, [])).slice(0, 4)) assert.equal(group.length, SIX)
    assert.equal(all.includes('воробей'), lang === 'ru')
  }
})
test('words: every start has gaps with a choice, and nothing left of the notation', () => {
  for (const lang of ['en', 'ru', 'he', 'fr'] as const) assert.ok(starts(lang).length >= 10)
  for (const lang of ['en', 'ru', 'he', 'fr'] as const) for (const lines of starts(lang)) {
    const all = lines.flat()
    assert.ok(lines.length >= 3 && all.filter((p) => p.fits).length >= 3)
    for (const p of all) assert.ok(p.fits ? p.fits.length % SIX === 0 && new Set(p.fits).size === p.fits.length : p.word && !/[(|)/]/.test(p.word), JSON.stringify(p))
  }
})
test('words: tidying keeps the lines and their order, and nothing overlaps or sticks out', () => {
  const tiles = [{ id: 'b', x: 0.5, y: 30 }, { id: 'a', x: 0.1, y: 38 }, { id: 'c', x: 0, y: 120 }, { id: 'd', x: 0.9, y: 118 }, { id: 'e', x: 0.95, y: 125 }]
  const out = tidy(tiles, 300, () => 100)
  assert.deepEqual(out.map((t) => t.id), ['a', 'b', 'c', 'd', 'e'])
  assert.deepEqual(out.map((t) => t.y), [22, 22, 70, 70, 118])
  for (const t of out) assert.ok(t.x * 300 + 100 <= 300)
})
