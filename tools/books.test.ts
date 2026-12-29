import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inUse, nameOf, readTags } from '../src/modules/books/tags.ts'
import { readTags as readMethodTags } from '../src/modules/methods/tags.ts'
import { bubble } from '../src/games/globe.ts'

test('tags: known ones are recognised in both languages, new ones stay as typed, none twice', () => {
  assert.deepEqual(readTags('Наука, fiction,  Science , My tag, my tag,,'), ['science', 'fiction', 'My tag'])
  assert.deepEqual(readTags(' '), [])
  // what the edit window shows is read back as the same tags
  for (const lang of ['en', 'ru'] as const) assert.deepEqual(readTags(['myths', 'spirit', 'Sea'].map((x) => nameOf(x)[lang]).join(', ')), ['myths', 'spirit', 'Sea'])
})
test('tags: the most common come first, books without tags are fine', () => {
  assert.deepEqual(inUse([{ tags: ['a'] }, { tags: ['b', 'a'] }, {}]), [{ tag: 'a', n: 2 }, { tag: 'b', n: 1 }])
})
test('globe: more about a country makes its bubble bigger, but only up to a point', () => {
  assert.ok(bubble(1, false) < bubble(2, false) && bubble(2, false) < bubble(4, false))
  assert.equal(bubble(50, false), bubble(500, false))
  assert.ok(bubble(50, false) <= 20)
})
test('methods: several tags, known in both languages, and one already in use is not doubled', () => {
  assert.deepEqual(readMethodTags(' сон , Emotions,sleep,'), ['sleep', 'feelings'])
  assert.deepEqual(readMethodTags('Тело, Сострадание и эмпатия'), ['body', 'compassion'])
  assert.deepEqual(readMethodTags('money, Медитации', ['Money']), ['Money', 'meditation'])
  assert.deepEqual(readMethodTags(' , '), [])
})
