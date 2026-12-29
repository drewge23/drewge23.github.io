import assert from 'node:assert/strict'
import { test } from 'node:test'
import { join, split } from './me-files.ts'

const item = (id: string, visible?: string, extra = {}) => ({ id, visible, ...extra })
const doc = {
  texts: { name: { en: 'A', ru: 'А' } },
  portrait: null,
  booking: 'https://calendar.google.com/calendar/appointments/schedules/x?gv=true',
  myCalendar: { id: 'someone@example.com', view: 'WEEK' },
  contacts: [item('a', 'private'), item('b', 'public'), item('c', 'private')],
  reviews: [],
  skills: [item('s1', 'public'), item('s2', 'public', { sample: true }), item('s3')],
  poems: [item('p1', 'private'), item('p2', 'private')],
  meetings: [item('m1', 'public', { draft: true })], methods: [item('t1', 'private'), item('t2', 'public')], exercises: [], records: [], education: [], work: [item('w1', 'private'), item('w2', 'public')], other: [item('o1')], books: [], volunteering: [], photos: [item('f1', 'private'), item('f2', 'public'), item('f3')],
  birthdays: [item('b1'), item('b2', 'public')], projects: [item('x', 'public')],
}

test('only explicitly public, confirmed items are published', () => {
  const { open } = split(doc)
  assert.deepEqual((open.contacts as { id: string }[]).map((x) => x.id), ['b'])
  assert.deepEqual((open.skills as { id: string }[]).map((x) => x.id), ['s1'])
  assert.deepEqual((open.photos as { id: string }[]).map((x) => x.id), ['f2'])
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

test('drafts and private tabs are never published, even if marked public', () => {
  const { open, held } = split(doc)
  assert.equal('birthdays' in open, false)
  assert.equal('projects' in open, false)
  assert.equal('methods' in open, false)
  assert.equal(JSON.stringify(open).includes('someone@example.com'), false)
  assert.deepEqual(open.meetings, [])
  assert.equal((held.birthdays as unknown[]).length, 2)
  assert.equal((held.methods as unknown[]).length, 2)
})
