import assert from 'node:assert/strict'
import { test } from 'node:test'
import { judge, TASKS } from '../src/games/functions.ts'
import { FRIENDS, TONGUES } from '../src/games/languages.ts'
import { SNIPPETS } from '../src/games/output.ts'

const unique = (list: string[]) => assert.equal(new Set(list).size, list.length, list.join())

test('languages: one gap in every sentence, three different answers, no id twice', () => {
  const gaps = TONGUES.flatMap((t) => t.gaps)
  for (const g of gaps) {
    assert.equal(g.text.split('___').length, 2, g.id)
    unique(g.options)
  }
  for (const f of FRIENDS) { unique(f.options.map((o) => o.en)); unique(f.options.map((o) => o.ru)) }
  unique([...gaps, ...FRIENDS].map((x) => x.id))
  unique([...SNIPPETS, ...TASKS].map((x) => x.id))
})

test('code: the JavaScript really prints what the site says', async () => {
  const plain = (v: unknown): string => (Array.isArray(v) ? `[${v.map(plain).join(', ')}]` : String(v))
  for (const s of SNIPPETS.filter((x) => x.in === 'JavaScript')) {
    const lines: string[] = []
    new Function('console', s.code)({ log: (v: unknown) => lines.push(plain(v)) })
    await new Promise((r) => setTimeout(r, 20))
    assert.equal(lines.join(' '), s.options[0], s.id)
    unique(s.options)
  }
})

test('code: every solution passes, an empty function and broken code do not', () => {
  for (const t of TASKS) {
    assert.deepEqual(judge(t.solution, t.name, t.tests), { ok: true }, t.id)
    assert.equal(judge(t.start, t.name, t.tests).ok, false, t.id)
  }
  const [add] = TASKS
  assert.deepEqual(judge('function add(a, b) { return a - b }', 'add', add.tests), { ok: false, args: [2, 3], got: '-1', want: '5' })
  assert.match(JSON.stringify(judge('function add(a, b) { return', 'add', add.tests)), /SyntaxError/)
  assert.match(JSON.stringify(judge('let x = 1', 'add', add.tests)), /not a function/)
  // the list a function was given may be changed by it, and the next visit still gets the right one
  judge('function biggest(n) { return n.sort((a, b) => b - a)[0] }', 'biggest', TASKS[3].tests)
  assert.deepEqual(TASKS[3].tests[0][0], [[3, 9, 2]])
})
