import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moved } from '../src/core/order.ts'

test('an item moves up and down, and not past the ends', () => {
  const list = ['a', 'b', 'c'].map((id) => ({ id }))
  const ids = (id: string, step: number) => moved(list, id, step).map((x) => x.id).join('')
  assert.equal(ids('b', -1), 'bac')
  assert.equal(ids('b', 1), 'acb')
  assert.equal(ids('a', -1), 'abc')
  assert.equal(ids('c', 1), 'abc')
  assert.equal(ids('x', 1), 'abc')
  assert.equal(list.map((x) => x.id).join(''), 'abc')
})
