import type { L } from '../core/i18n'

export type Task = { id: string; title: L; text: L; start: string; name: string; /** What goes in, and what has to come out. */ tests: [unknown[], unknown][]; hint: L; solution: string }
const start = (name: string, args: string) => `function ${name}(${args}) {\n  \n}`

/** From easy to harder. */
export const TASKS: Task[] = [
  { id: 'add', name: 'add', start: start('add', 'a, b'), title: { en: 'Add', ru: 'Сложить', he: 'חיבור', fr: 'Additionner' },
    text: { en: 'Return the sum of two numbers.', ru: 'Верни сумму двух чисел.', he: 'החזירו את הסכום של שני מספרים.', fr: 'Renvoie la somme de deux nombres.' },
    tests: [[[2, 3], 5], [[-1, 1], 0], [[10, 0.5], 10.5]],
    hint: { en: 'Begin with the word return.', ru: 'Начни со слова return.', he: 'התחילו במילה return.', fr: 'Commence par le mot return.' }, solution: `function add(a, b) {\n  return a + b\n}` },
  { id: 'even', name: 'isEven', start: start('isEven', 'n'), title: { en: 'Even or not', ru: 'Чётное или нет', he: 'זוגי או לא', fr: 'Pair ou non' },
    text: { en: 'Return true if the number is even, and false if it isn’t.', ru: 'Верни true, если число чётное, и false, если нет.', he: 'החזירו true אם המספר זוגי, ו־false אם לא.', fr: 'Renvoie true si le nombre est pair, et false sinon.' },
    tests: [[[4], true], [[7], false], [[0], true], [[-3], false]],
    hint: { en: 'n % 2 is what is left after dividing by 2.', ru: 'n % 2 это остаток от деления на 2.', he: '\u2066n % 2\u2069 הוא מה שנשאר אחרי חלוקה ב־2.', fr: 'n % 2, c’est le reste de la division par 2.' }, solution: `function isEven(n) {\n  return n % 2 === 0\n}` },
  { id: 'reverse', name: 'reverse', start: start('reverse', 'text'), title: { en: 'Backwards', ru: 'Задом наперёд', he: 'הפוך', fr: 'À l’envers' },
    text: { en: 'Return the text written backwards.', ru: 'Верни строку задом наперёд.', he: 'החזירו את הטקסט כתוב מהסוף להתחלה.', fr: 'Renvoie le texte écrit à l’envers.' },
    tests: [[['abc'], 'cba'], [['stressed'], 'desserts'], [[''], '']],
    hint: { en: 'Go through the letters and add each one in front. Or turn the text into a list: lists have reverse().', ru: 'Пройди по буквам и добавляй каждую в начало. Или преврати строку в список: у списков есть reverse().', he: 'עברו על האותיות והוסיפו כל אחת בהתחלה. או הפכו את הטקסט לרשימה: לרשימות יש \u2066reverse()\u2069.', fr: 'Parcours les lettres et ajoute chacune au début. Ou transforme le texte en liste : les listes ont reverse().' }, solution: `function reverse(text) {\n  let result = ''\n  for (const letter of text) result = letter + result\n  return result\n}` },
  { id: 'biggest', name: 'biggest', start: start('biggest', 'numbers'), title: { en: 'The biggest', ru: 'Самое большое', he: 'הגדול ביותר', fr: 'Le plus grand' },
    text: { en: 'Return the biggest number in the list. There is always at least one.', ru: 'Верни самое большое число из списка. Хотя бы одно в нём есть всегда.', he: 'החזירו את המספר הגדול ביותר ברשימה. תמיד יש בה לפחות אחד.', fr: 'Renvoie le plus grand nombre de la liste. Il y en a toujours au moins un.' },
    tests: [[[[3, 9, 2]], 9], [[[-5, -2, -8]], -2], [[[7]], 7]],
    hint: { en: 'Don’t begin with 0: all the numbers may be below it.', ru: 'Не начинай с 0: все числа могут быть меньше.', he: 'אל תתחילו מ־0: אולי כל המספרים קטנים ממנו.', fr: 'Ne pars pas de 0 : tous les nombres peuvent être plus petits.' }, solution: `function biggest(numbers) {\n  let best = numbers[0]\n  for (const n of numbers) if (n > best) best = n\n  return best\n}` },
  { id: 'vowels', name: 'countVowels', start: start('countVowels', 'text'), title: { en: 'Vowels', ru: 'Гласные', he: 'תנועות', fr: 'Voyelles' },
    text: { en: 'Count the English vowels a, e, i, o, u, capital ones too.', ru: 'Посчитай английские гласные a, e, i, o, u, в том числе заглавные.', he: 'ספרו את התנועות באנגלית \u2066a, e, i, o, u\u2069, גם באותיות גדולות.', fr: 'Compte les voyelles anglaises a, e, i, o, u, majuscules comprises.' },
    tests: [[['banana'], 3], [['Rhythm'], 0], [['AEIOU and u'], 7]],
    hint: { en: "'aeiou'.includes(letter) says whether a letter is one of them.", ru: "'aeiou'.includes(letter) скажет, гласная ли это.", he: '\u2066\'aeiou\'.includes(letter)\u2069 אומר אם האות היא אחת מהן.', fr: '\'aeiou\'.includes(letter) dit si une lettre en fait partie.' }, solution: `function countVowels(text) {\n  let count = 0\n  for (const letter of text.toLowerCase()) {\n    if ('aeiou'.includes(letter)) count++\n  }\n  return count\n}` },
  { id: 'fizz', name: 'fizzBuzz', start: start('fizzBuzz', 'n'), title: { en: 'FizzBuzz', ru: 'FizzBuzz', he: 'FizzBuzz', fr: 'FizzBuzz' },
    text: { en: 'A classic of job interviews. Return "Fizz" if n divides by 3, "Buzz" if by 5, "FizzBuzz" if by both, and otherwise n itself.', ru: 'Классика собеседований. Верни "Fizz", если n делится на 3, "Buzz", если на 5, "FizzBuzz", если на оба, а иначе само n.', he: 'קלאסיקה של ראיונות עבודה. החזירו \u2066"Fizz"\u2069 אם n מתחלק ב־3, \u2066"Buzz"\u2069 אם ב־5, \u2066"FizzBuzz"\u2069 אם בשניהם, ואחרת את n עצמו.', fr: 'Un classique des entretiens d’embauche. Renvoie "Fizz" si n est divisible par 3, "Buzz" si c’est par 5, "FizzBuzz" si c’est par les deux, et sinon n lui-même.' },
    tests: [[[9], 'Fizz'], [[10], 'Buzz'], [[30], 'FizzBuzz'], [[7], 7]],
    hint: { en: 'Check “both” first.', ru: 'Сначала проверь «на оба».', he: 'בדקו קודם את ״בשניהם״.', fr: 'Vérifie d’abord « les deux ».' }, solution: `function fizzBuzz(n) {\n  if (n % 15 === 0) return 'FizzBuzz'\n  if (n % 3 === 0) return 'Fizz'\n  if (n % 5 === 0) return 'Buzz'\n  return n\n}` },
  { id: 'palindrome', name: 'isPalindrome', start: start('isPalindrome', 'text'), title: { en: 'Palindrome', ru: 'Палиндром', he: 'פלינדרום', fr: 'Palindrome' },
    text: { en: 'Return true if the text reads the same both ways. Spaces and capital letters don’t count.', ru: 'Верни true, если строка читается одинаково в обе стороны. Пробелы и заглавные буквы не важны.', he: 'החזירו true אם הטקסט נקרא אותו דבר משני הכיוונים. רווחים ואותיות גדולות לא נחשבים.', fr: 'Renvoie true si le texte se lit pareil dans les deux sens. Les espaces et les majuscules ne comptent pas.' },
    tests: [[['level'], true], [['Never odd or even'], true], [['А роза упала на лапу Азора'], true], [['chess'], false]],
    hint: { en: 'Clean it first: text.toLowerCase().replaceAll(\' \', \'\').', ru: 'Сначала почисти: text.toLowerCase().replaceAll(\' \', \'\').', he: 'קודם נקו אותו: \u2066text.toLowerCase().replaceAll(\' \', \'\')\u2069.', fr: 'Nettoie-le d’abord : text.toLowerCase().replaceAll(\' \', \'\').' }, solution: `function isPalindrome(text) {\n  const clean = text.toLowerCase().replaceAll(' ', '')\n  return clean === [...clean].reverse().join('')\n}` },
  { id: 'pair', name: 'findPair', start: start('findPair', 'numbers, sum'), title: { en: 'A pair', ru: 'Пара', he: 'זוג', fr: 'Une paire' },
    text: { en: 'Two of the numbers add up to sum. Return their places in the list, the smaller place first. Places are counted from 0.', ru: 'Два числа из списка в сумме дают sum. Верни их места в списке, меньшее первым. Места считаются с 0.', he: 'סכומם של שניים מהמספרים הוא sum. החזירו את המקומות שלהם ברשימה, הקטן קודם. סופרים מ־0.', fr: 'La somme de deux des nombres est sum. Renvoie leurs positions dans la liste, la plus petite d’abord. On compte à partir de 0.' },
    tests: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[5, 1, 5], 10], [0, 2]]],
    hint: { en: 'Two loops are fine: the second one begins right after the first.', ru: 'Можно двумя циклами: второй начинается сразу за первым.', he: 'אפשר בשתי לולאות: השנייה מתחילה מיד אחרי הראשונה.', fr: 'Deux boucles suffisent : la seconde commence juste après la première.' }, solution: `function findPair(numbers, sum) {\n  for (let i = 0; i < numbers.length; i++) {\n    for (let j = i + 1; j < numbers.length; j++) {\n      if (numbers[i] + numbers[j] === sum) return [i, j]\n    }\n  }\n}` },
  { id: 'brackets', name: 'isBalanced', start: start('isBalanced', 'text'), title: { en: 'Brackets', ru: 'Скобки', he: 'סוגריים', fr: 'Parenthèses' },
    text: { en: 'The text has only the brackets ( ) [ ] { }. Return true if every one is closed, and in the right order.', ru: 'В строке только скобки ( ) [ ] { }. Верни true, если все закрыты, и в правильном порядке.', he: 'בטקסט יש רק סוגריים: \u2066( ) [ ] { }\u2069. החזירו true אם כולם נסגרים, ובסדר הנכון.', fr: 'Le texte ne contient que ( ) [ ] { }. Renvoie true si tout est refermé, et dans le bon ordre.' },
    tests: [[['([]{})'], true], [['(]'], false], [['([)]'], false], [['(('], false], [[''], true]],
    hint: { en: 'Keep a list of the open ones. A closing bracket has to match the last of them.', ru: 'Веди список открытых. Закрывающая должна подходить к последней из них.', he: 'שמרו רשימה של הפתוחים. סוגר חייב להתאים לאחרון שבהם.', fr: 'Garde une liste de ceux qui sont ouverts. Un signe fermant doit correspondre au dernier.' }, solution: `function isBalanced(text) {\n  const pairs = { ')': '(', ']': '[', '}': '{' }\n  const open = []\n  for (const c of text) {\n    if (!pairs[c]) open.push(c)\n    else if (open.pop() !== pairs[c]) return false\n  }\n  return open.length === 0\n}` },
  { id: 'fibonacci', name: 'fibonacci', start: start('fibonacci', 'n'), title: { en: 'Fibonacci, fast', ru: 'Быстрый Фибоначчи', he: 'פיבונאצ׳י מהיר', fr: 'Fibonacci, vite' },
    text: { en: '1, 1, 2, 3, 5, 8… Every number is the sum of the two before it. Return the n-th one. It has to manage the 70th as well.', ru: '1, 1, 2, 3, 5, 8… Каждое число равно сумме двух предыдущих. Верни n-е. С 70-м тоже надо справиться.', he: '\u20661, 1, 2, 3, 5, 8…\u2069 כל מספר הוא סכום השניים שלפניו. החזירו את המספר ה־n. צריך להסתדר גם עם ה־70.', fr: '1, 1, 2, 3, 5, 8… Chaque nombre est la somme des deux précédents. Renvoie le n-ième. Il faut aussi s’en sortir avec le 70e.' },
    tests: [[[1], 1], [[2], 1], [[10], 55], [[70], 190392490709135]],
    hint: { en: 'A function that calls itself twice would take years. Go from the beginning and remember the last two.', ru: 'Функция, которая дважды вызывает себя, будет считать годами. Иди с начала и помни два последних.', he: 'פונקציה שקוראת לעצמה פעמיים תרוץ שנים. התחילו מההתחלה וזכרו את השניים האחרונים.', fr: 'Une fonction qui s’appelle deux fois elle-même mettrait des années. Pars du début et retiens les deux derniers.' }, solution: `function fibonacci(n) {\n  let [a, b] = [1, 1]\n  for (let i = 2; i < n; i++) [a, b] = [b, a + b]\n  return b\n}` },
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
