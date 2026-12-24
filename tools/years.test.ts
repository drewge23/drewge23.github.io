import assert from 'node:assert/strict'
import test from 'node:test'
import { arrange, neat, span } from '../src/modules/about/years.ts'

test('years are read however they are typed', () => {
  assert.deepEqual(span('2019'), { from: 2019, to: 2019 })
  assert.deepEqual(span('2015-2019'), { from: 2015, to: 2019 })
  assert.deepEqual(span('05.2024'), { from: 2024, to: 2024 })
  for (const open of ['2023–', '2023 - now', 'since 2023', 'с 2023', '2023 — н.в.', '2023–настоящее время']) assert.deepEqual(span(open), { from: 2023, to: Infinity }, open)
  for (const none of ['', '  ', 'as a child', '12']) assert.equal(span(none), null)
})

test('the timeline runs from the newest to the oldest, and undated things stay apart', () => {
  const items = ['2015–2019', '', '2021–', '2026-2027', '2023-2026', '2025–2026', 'long ago', '2023–', '2019'].map((years) => ({ years }))
  const { dated, undated } = arrange(items)
  assert.deepEqual(dated.map((x) => x.years), ['2023–', '2021–', '2026-2027', '2025–2026', '2023-2026', '2019', '2015–2019'])
  assert.deepEqual(undated.map((x) => x.years), ['', 'long ago'])
})

test('years are shown with a proper dash', () => {
  assert.equal(neat('2015 - 2019', 'now'), '2015–2019')
  assert.equal(neat('2023-', 'now'), '2023–now')
  assert.equal(neat(' 2024 ', 'now'), '2024')
})
