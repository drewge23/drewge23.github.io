import type { L } from '../core/i18n'

export type Task = { id: string; title: L; text: L; start: string; name: string; /** What goes in, and what has to come out. */ tests: [unknown[], unknown][]; hint: L; solution: string }
const start = (name: string, args: string) => `function ${name}(${args}) {\n  \n}`

/** From easy to harder. */
export const TASKS: Task[] = [
  { id: 'add', name: 'add', start: start('add', 'a, b'), title: { en: 'Add', ru: 'Сложить' },
    text: { en: 'Return the sum of two numbers.', ru: 'Верни сумму двух чисел.' },
    tests: [[[2, 3], 5], [[-1, 1], 0], [[10, 0.5], 10.5]],
    hint: { en: 'Begin with the word return.', ru: 'Начни со слова return.' }, solution: `function add(a, b) {\n  return a + b\n}` },
  { id: 'even', name: 'isEven', start: start('isEven', 'n'), title: { en: 'Even or not', ru: 'Чётное или нет' },
    text: { en: 'Return true if the number is even, and false if it isn’t.', ru: 'Верни true, если число чётное, и false, если нет.' },
    tests: [[[4], true], [[7], false], [[0], true], [[-3], false]],
    hint: { en: 'n % 2 is what is left after dividing by 2.', ru: 'n % 2 это остаток от деления на 2.' }, solution: `function isEven(n) {\n  return n % 2 === 0\n}` },
  { id: 'reverse', name: 'reverse', start: start('reverse', 'text'), title: { en: 'Backwards', ru: 'Задом наперёд' },
    text: { en: 'Return the text written backwards.', ru: 'Верни строку задом наперёд.' },
    tests: [[['abc'], 'cba'], [['stressed'], 'desserts'], [[''], '']],
    hint: { en: 'Go through the letters and add each one in front. Or turn the text into a list: lists have reverse().', ru: 'Пройди по буквам и добавляй каждую в начало. Или преврати строку в список: у списков есть reverse().' }, solution: `function reverse(text) {\n  let result = ''\n  for (const letter of text) result = letter + result\n  return result\n}` },
  { id: 'biggest', name: 'biggest', start: start('biggest', 'numbers'), title: { en: 'The biggest', ru: 'Самое большое' },
    text: { en: 'Return the biggest number in the list. There is always at least one.', ru: 'Верни самое большое число из списка. Хотя бы одно в нём есть всегда.' },
    tests: [[[[3, 9, 2]], 9], [[[-5, -2, -8]], -2], [[[7]], 7]],
    hint: { en: 'Don’t begin with 0: all the numbers may be below it.', ru: 'Не начинай с 0: все числа могут быть меньше.' }, solution: `function biggest(numbers) {\n  let best = numbers[0]\n  for (const n of numbers) if (n > best) best = n\n  return best\n}` },
  { id: 'vowels', name: 'countVowels', start: start('countVowels', 'text'), title: { en: 'Vowels', ru: 'Гласные' },
    text: { en: 'Count the English vowels a, e, i, o, u, capital ones too.', ru: 'Посчитай английские гласные a, e, i, o, u, в том числе заглавные.' },
    tests: [[['banana'], 3], [['Rhythm'], 0], [['AEIOU and u'], 7]],
    hint: { en: "'aeiou'.includes(letter) says whether a letter is one of them.", ru: "'aeiou'.includes(letter) скажет, гласная ли это." }, solution: `function countVowels(text) {\n  let count = 0\n  for (const letter of text.toLowerCase()) {\n    if ('aeiou'.includes(letter)) count++\n  }\n  return count\n}` },
  { id: 'fizz', name: 'fizzBuzz', start: start('fizzBuzz', 'n'), title: { en: 'FizzBuzz', ru: 'FizzBuzz' },
    text: { en: 'A classic of job interviews. Return "Fizz" if n divides by 3, "Buzz" if by 5, "FizzBuzz" if by both, and otherwise n itself.', ru: 'Классика собеседований. Верни "Fizz", если n делится на 3, "Buzz", если на 5, "FizzBuzz", если на оба, а иначе само n.' },
    tests: [[[9], 'Fizz'], [[10], 'Buzz'], [[30], 'FizzBuzz'], [[7], 7]],
    hint: { en: 'Check “both” first.', ru: 'Сначала проверь «на оба».' }, solution: `function fizzBuzz(n) {\n  if (n % 15 === 0) return 'FizzBuzz'\n  if (n % 3 === 0) return 'Fizz'\n  if (n % 5 === 0) return 'Buzz'\n  return n\n}` },
  { id: 'palindrome', name: 'isPalindrome', start: start('isPalindrome', 'text'), title: { en: 'Palindrome', ru: 'Палиндром' },
    text: { en: 'Return true if the text reads the same both ways. Spaces and capital letters don’t count.', ru: 'Верни true, если строка читается одинаково в обе стороны. Пробелы и заглавные буквы не важны.' },
    tests: [[['level'], true], [['Never odd or even'], true], [['А роза упала на лапу Азора'], true], [['chess'], false]],
    hint: { en: 'Clean it first: text.toLowerCase().replaceAll(\' \', \'\').', ru: 'Сначала почисти: text.toLowerCase().replaceAll(\' \', \'\').' }, solution: `function isPalindrome(text) {\n  const clean = text.toLowerCase().replaceAll(' ', '')\n  return clean === [...clean].reverse().join('')\n}` },
  { id: 'pair', name: 'findPair', start: start('findPair', 'numbers, sum'), title: { en: 'A pair', ru: 'Пара' },
    text: { en: 'Two of the numbers add up to sum. Return their places in the list, the smaller place first. Places are counted from 0.', ru: 'Два числа из списка в сумме дают sum. Верни их места в списке, меньшее первым. Места считаются с 0.' },
    tests: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[5, 1, 5], 10], [0, 2]]],
    hint: { en: 'Two loops are fine: the second one begins right after the first.', ru: 'Можно двумя циклами: второй начинается сразу за первым.' }, solution: `function findPair(numbers, sum) {\n  for (let i = 0; i < numbers.length; i++) {\n    for (let j = i + 1; j < numbers.length; j++) {\n      if (numbers[i] + numbers[j] === sum) return [i, j]\n    }\n  }\n}` },
  { id: 'brackets', name: 'isBalanced', start: start('isBalanced', 'text'), title: { en: 'Brackets', ru: 'Скобки' },
    text: { en: 'The text has only the brackets ( ) [ ] { }. Return true if every one is closed, and in the right order.', ru: 'В строке только скобки ( ) [ ] { }. Верни true, если все закрыты, и в правильном порядке.' },
    tests: [[['([]{})'], true], [['(]'], false], [['([)]'], false], [['(('], false], [[''], true]],
    hint: { en: 'Keep a list of the open ones. A closing bracket has to match the last of them.', ru: 'Веди список открытых. Закрывающая должна подходить к последней из них.' }, solution: `function isBalanced(text) {\n  const pairs = { ')': '(', ']': '[', '}': '{' }\n  const open = []\n  for (const c of text) {\n    if (!pairs[c]) open.push(c)\n    else if (open.pop() !== pairs[c]) return false\n  }\n  return open.length === 0\n}` },
  { id: 'fibonacci', name: 'fibonacci', start: start('fibonacci', 'n'), title: { en: 'Fibonacci, fast', ru: 'Быстрый Фибоначчи' },
    text: { en: '1, 1, 2, 3, 5, 8… Every number is the sum of the two before it. Return the n-th one. It has to manage the 70th as well.', ru: '1, 1, 2, 3, 5, 8… Каждое число равно сумме двух предыдущих. Верни n-е. С 70-м тоже надо справиться.' },
    tests: [[[1], 1], [[2], 1], [[10], 55], [[70], 190392490709135]],
    hint: { en: 'A function that calls itself twice would take years. Go from the beginning and remember the last two.', ru: 'Функция, которая дважды вызывает себя, будет считать годами. Иди с начала и помни два последних.' }, solution: `function fibonacci(n) {\n  let [a, b] = [1, 1]\n  for (let i = 2; i < n; i++) [a, b] = [b, a + b]\n  return b\n}` },
]

export type Verdict = { ok: true } | { ok: false; error: string } | { ok: false; args: unknown[]; got: string; want: string }

/** Runs in a worker as text, so it can't use anything from outside. Stops at the first test that fails. */
export function judge(code: string, name: string, tests: [unknown[], unknown][]): Verdict {
  const show = (v: unknown): string => (v === undefined ? 'undefined' : typeof v === 'number' || typeof v === 'bigint' ? String(v) : typeof v === 'function' ? 'a function' : JSON.stringify(v))
  try {
    const f = new Function(`${code}\n;return typeof ${name} === 'function' ? ${name} : null`)()
    if (!f) return { ok: false, error: `${name} is not a function` }
    for (const [args, want] of tests) {
      const got = show(f(...JSON.parse(JSON.stringify(args))))
      if (got !== show(want)) return { ok: false, args, got, want: show(want) }
    }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: String(e) }
  }
}

/** `null` = it didn't finish in time. */
export function run(task: Task, code: string, limit = 2000): Promise<Verdict | null> {
  const url = URL.createObjectURL(new Blob([`const judge = ${judge.toString()}\nonmessage = (e) => postMessage(judge(...e.data))`], { type: 'text/javascript' }))
  const worker = new Worker(url)
  return new Promise<Verdict | null>((done) => {
    const late = setTimeout(() => done(null), limit)
    worker.onmessage = (e) => { clearTimeout(late); done(e.data) }
    worker.onerror = (e) => { clearTimeout(late); done({ ok: false, error: e.message }) }
    worker.postMessage([code, task.name, task.tests])
  }).finally(() => { worker.terminate(); URL.revokeObjectURL(url) })
}
