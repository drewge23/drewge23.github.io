import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TEXTS } from '../src/content/site.ts'
import type { L } from '../src/core/i18n.tsx'
import { PROBLEMS } from '../src/games/algebra.ts'
import { TASKS } from '../src/games/functions.ts'
import { FRIENDS, TONGUES } from '../src/games/languages.ts'
import { SNIPPETS } from '../src/games/output.ts'
import { TAGS } from '../src/modules/books/tags.ts'

/** Every { en, ru, … } inside, however deep. */
const all = (x: unknown): L[] => (!x || typeof x !== 'object' ? [] : 'en' in x && 'ru' in x ? [x as L] : Object.values(x).flatMap(all))

test('texts: whatever visitors read is in all four languages', () => {
  // these are only shown to Andrei, or are the same everywhere
  const own = ['name', 'overview.lead', 'overview.about', 'methods.title', 'methods.lead']
  for (const [id, l] of Object.entries(TEXTS) as [string, L][]) if (l.en && !own.includes(id)) assert.ok(l.ru && l.he && l.fr, id)
  for (const l of all([PROBLEMS, TASKS, FRIENDS, TONGUES, SNIPPETS, TAGS])) assert.ok(l.ru && l.he && l.fr, l.en)
})
test('texts: the coloured box is in every language or in none, and French punctuation keeps its space', () => {
  for (const l of [...Object.values(TEXTS) as L[], ...all([PROBLEMS, TASKS, FRIENDS, TONGUES, SNIPPETS])]) {
    const langs = [l.en, l.ru, l.he, l.fr].filter((s): s is string => !!s)
    if (l.en.startsWith('[') || / \[/.test(l.en)) assert.equal(new Set(langs.map((s) => s.includes('['))).size, 1, l.en)
    assert.ok(!/ [!?:;»]|« /.test(l.fr ?? ''), l.fr)
    // a Hebrew line that begins with a Latin word is laid out from the left
    const first = l.he?.replace(/\u2066[^\u2069]*\u2069/g, '').match(/\p{L}/u)?.[0]
    assert.ok(!first || !/[א-ת]/.test(l.he!) || /[א-ת]/.test(first), l.he)
    assert.equal(l.he?.split('\u2066').length, l.he?.split('\u2069').length, l.he)
  }
})
