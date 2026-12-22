import assert from 'node:assert/strict'
import { test } from 'node:test'
import { join, split } from './me-files.ts'

const item = (id: string, visible?: string, extra = {}) => ({ id, visible, ...extra })
const doc = {
  texts: { name: { en: 'A', ru: 'А' } },
  portrait: null,
  contacts: [item('a', 'private'), item('b', 'public'), item('c', 'private')],
  reviews: [],
  skills: [item('s1', 'public'), item('s2', 'public', { sample: true }), item('s3')],
  poems: [item('p1', 'private'), item('p2', 'private')],
  birthdays: [item('b1'), item('b2', 'public')],
}

test('only explicitly public, confirmed items are published', () => {
  const { open } = split(doc)
  assert.deepEqual((open.contacts as { id: string }[]).map((x) => x.id), ['b'])
  assert.deepEqual((open.skills as { id: string }[]).map((x) => x.id), ['s1'])
  assert.deepEqual(open.poems, [])
})

test('unknown fields are not published', () => {
  assert.equal('diary' in split({ ...doc, diary: 'secret' }).open, false)
})

test('splitting and joining keeps every item in order', () => {
  const { open, held } = split(doc)
  const { portrait: _, ...rest } = doc
  assert.deepEqual(join(open, held), rest)
})

test('birthdays are never published, even if marked public', () => {
  const { open, held } = split(doc)
  assert.equal('birthdays' in open, false)
  assert.equal(held.birthdays.length, 2)
})
