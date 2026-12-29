import type { L } from '../core/i18n'

/** The right answer is the first one; the page shuffles them. */
export type Snippet = { id: string; in: 'JavaScript' | 'Python'; code: string; options: [string, string, string]; why: L }
const ERROR = '(error)'

export const SNIPPETS: Snippet[] = [
  { id: 'ha', in: 'Python', code: `print('ha' * 3)`, options: ['hahaha', 'ha3', ERROR],
    why: { en: 'In Python a text can be multiplied.', ru: 'В Python строку можно умножать.' } },
  { id: 'loop', in: 'JavaScript', code: `let sum = 0\nfor (let i = 1; i < 5; i++) {\n  if (i % 2 === 1) sum += i\n}\nconsole.log(sum)`, options: ['4', '9', '10'],
    why: { en: 'Only 1 and 3 are odd here: the loop stops before 5.', ru: 'Нечётные здесь только 1 и 3: до 5 цикл не доходит.' } },
  { id: 'plus', in: 'JavaScript', code: `console.log('2' + 2)`, options: ['22', '4', ERROR],
    why: { en: 'With a text on one side, plus glues things together.', ru: 'Если с одной стороны строка, плюс склеивает.' } },
  { id: 'alias', in: 'Python', code: `a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)`, options: ['[1, 2, 3, 4]', '[1, 2, 3]', ERROR],
    why: { en: 'a and b are two names for one list.', ru: 'a и b это два имени одного списка.' } },
  { id: 'floor', in: 'Python', code: `print(7 // -2)`, options: ['-4', '-3', '-3.5'],
    why: { en: '// rounds down, and below −3.5 comes −4.', ru: '// округляет вниз, а ниже −3,5 идёт −4.' } },
  { id: 'float', in: 'JavaScript', code: `console.log(0.1 + 0.2 === 0.3)`, options: ['false', 'true', ERROR],
    why: { en: 'In binary these fractions never end, so a little is lost: the sum is 0.30000000000000004.', ru: 'В двоичной записи эти дроби бесконечны, и чуть-чуть теряется: в сумме 0.30000000000000004.' } },
  { id: 'sort', in: 'JavaScript', code: `console.log([10, 9, 1].sort())`, options: ['[1, 10, 9]', '[1, 9, 10]', '[10, 9, 1]'],
    why: { en: 'Without a rule, sort compares numbers as texts, and “10” comes before “9”.', ru: 'Без правила sort сравнивает числа как строки, а «10» раньше «9».' } },
  { id: 'null', in: 'JavaScript', code: `console.log(typeof null)`, options: ['object', 'null', 'undefined'],
    why: { en: 'A mistake from 1995 that nobody can fix any more: too many sites rely on it.', ru: 'Ошибка 1995 года, которую уже не исправить: на неё опирается слишком много сайтов.' } },
  { id: 'default', in: 'Python', code: `def add(x, to=[]):\n    to.append(x)\n    return to\n\nadd(1)\nprint(add(2))`, options: ['[1, 2]', '[2]', ERROR],
    why: { en: 'The empty list is made once, together with the function, and is shared by all calls.', ru: 'Пустой список создаётся один раз, вместе с функцией, и он общий для всех вызовов.' } },
  { id: 'order', in: 'JavaScript', code: `setTimeout(() => console.log('A'))\nPromise.resolve().then(() => console.log('B'))\nconsole.log('C')`, options: ['C B A', 'A B C', 'C A B'],
    why: { en: 'First the code itself, then promises, and only then timers.', ru: 'Сначала сам код, потом промисы и только потом таймеры.' } },
  { id: 'var', in: 'JavaScript', code: `for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i))\n}`, options: ['3 3 3', '0 1 2', '2 2 2'],
    why: { en: 'var makes one i for the whole loop, and by the time the timers fire it is 3. With let it would be 0 1 2.', ru: 'var создаёт одну i на весь цикл, и к моменту срабатывания таймеров она равна 3. С let было бы 0 1 2.' } },
  { id: 'parse', in: 'JavaScript', code: `console.log(['1', '2', '3'].map(parseInt))`, options: ['[1, NaN, NaN]', '[1, 2, 3]', ERROR],
    why: { en: 'map also hands over the index, and parseInt takes it for the base: 2 in base 1 and 3 in base 2 don’t exist.', ru: 'map передаёт ещё и номер, а parseInt принимает его за систему счисления: 2 в системе с основанием 1 и 3 в двоичной не бывает.' } },
]
