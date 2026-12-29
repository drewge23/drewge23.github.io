import type { L } from '../core/i18n'

/** Famous algebra problems. In the words, `^{…}` is an exponent. */
export type Problem = {
  id: string
  from: L
  /** One line of MathML each. */
  math: string[]
  ask: L
  answer: number
  /** Wrong answers that deserve a better reply than "no". */
  near?: { at: number[]; say: L }[]
  hint: L
  solution: L
}

const n = (x: number) => `<mn>${x}</mn>`, i = (x: string) => `<mi>${x}</mi>`, o = (x: string) => `<mo>${x}</mo>`
const row = (...x: string[]) => `<mrow>${x.join('')}</mrow>`
const sup = (a: string, b: string) => `<msup>${a}${b}</msup>`
const root = (...x: string[]) => `<msqrt>${x.join('')}</msqrt>`
const x = i('x'), y = i('y'), x2 = sup(x, n(2)), plus = o('+'), minus = o('−'), is = o('=')
const inner = root(n(2), x, minus, n(1))
const pair = (sign: string) => sup(row(o('('), n(5), sign, n(2), root(n(6)), o(')')), row(x2, minus, n(3)))

export const PROBLEMS: Problem[] = [
  {
    id: 'sat',
    from: { en: 'An official SAT practice test, USA', ru: 'Официальный пробный SAT, США' },
    math: [n(3) + x + minus + y + is + n(12), `<mfrac>${sup(n(8), x)}${sup(n(2), y)}</mfrac>` + is + o('?')],
    ask: { en: 'What is the fraction equal to?', ru: 'Чему равна дробь?' },
    answer: 2 ** 12,
    near: [{ at: [12], say: { en: '12 is the exponent. What is the number itself?', ru: '12 это показатель степени. А само число?' } }],
    hint: { en: '8 is a power of 2 as well.', ru: '8 тоже степень двойки.' },
    solution: { en: '8 = 2^{3}, so 8^{x} = 2^{3x}. To divide powers of two, subtract the exponents: 2^{3x − y} = 2^{12} = 4096. There is no need to know x and y themselves.', ru: '8 = 2^{3}, поэтому 8^{x} = 2^{3x}. При делении степеней двойки показатели вычитаются: 2^{3x − y} = 2^{12} = 4096. Сами x и y знать не нужно.' },
  },
  {
    id: 'cardano',
    from: { en: 'Gerolamo Cardano, “Ars Magna”, 1545', ru: 'Джероламо Кардано, «Великое искусство», 1545' },
    math: [sup(x, n(3)) + plus + n(6) + x + is + n(20)],
    ask: { en: 'Find the real solution.', ru: 'Найди действительный корень.' },
    answer: 2,
    hint: { en: 'The bigger x is, the bigger the left side, so there is only one real solution. Try small whole numbers.', ru: 'Чем больше x, тем больше левая часть, поэтому действительный корень только один. Попробуй небольшие целые числа.' },
    solution: { en: '2^{3} + 6 · 2 = 8 + 12 = 20. Cardano’s own formula gives ∛(√108 + 10) − ∛(√108 − 10), which is also 2, though it hides it well.', ru: '2^{3} + 6 · 2 = 8 + 12 = 20. Формула самого Кардано даёт ∛(√108 + 10) − ∛(√108 − 10), и это тоже 2, хотя сразу не скажешь.' },
  },
  {
    id: 'aime',
    from: { en: 'AIME, the American invitational exam, 1983', ru: 'AIME, американская олимпиада, 1983' },
    math: [x2 + plus + n(18) + x + plus + n(30) + is + n(2) + root(x2, plus, n(18), x, plus, n(45))],
    ask: { en: 'What do you get if you multiply all the real solutions?', ru: 'Чему равно произведение всех действительных корней?' },
    answer: 20,
    near: [{ at: [36, 720], say: { en: 'Close. A square root is never negative, so one of the two cases drops out.', ru: 'Почти. Квадратный корень не бывает отрицательным, поэтому один из двух случаев отпадает.' } }],
    hint: { en: 'Almost the same thing stands on both sides. Call the whole square root y.', ru: 'Слева и справа стоит почти одно и то же. Обозначь весь квадратный корень буквой y.' },
    solution: { en: 'With y for the square root, the left side is y^{2} − 15, so y^{2} − 2y − 15 = 0 and y is 5 or −3. A square root can’t be −3, so x^{2} + 18x + 45 = 25, that is x^{2} + 18x + 20 = 0. It has two real solutions, and their product is the last number, 20.', ru: 'Если корень это y, то слева y^{2} − 15. Значит, y^{2} − 2y − 15 = 0, и y равен 5 или −3. Корень не может быть равен −3, поэтому x^{2} + 18x + 45 = 25, то есть x^{2} + 18x + 20 = 0. Действительных корней два, а их произведение равно свободному члену, 20.' },
  },
  {
    id: 'iit',
    from: { en: 'Entrance exam of the Indian Institutes of Technology, 1985', ru: 'Вступительный экзамен в Индийские технологические институты, 1985' },
    math: [pair(plus) + plus + pair(minus) + is + n(10)],
    ask: { en: 'There are four real solutions. What is the largest?', ru: 'Действительных корней четыре. Какой самый большой?' },
    answer: 2,
    near: [{ at: [-2, Math.SQRT2, -Math.SQRT2], say: { en: 'That is a solution, but there is a larger one.', ru: 'Это корень, но есть и побольше.' } }],
    hint: { en: 'Multiply 5 + 2√6 by 5 − 2√6.', ru: 'Умножь 5 + 2√6 на 5 − 2√6.' },
    solution: { en: 'The product is 25 − 24 = 1, so the second power is one divided by the first. Call the first y: y + 1/y = 10, and y = 5 + 2√6 or 5 − 2√6. So x^{2} − 3 is 1 or −1, and x is 2, −2, √2 or −√2.', ru: 'Произведение равно 25 − 24 = 1, поэтому вторая степень это единица, делённая на первую. Пусть первая y: y + 1/y = 10, и y = 5 + 2√6 или 5 − 2√6. Значит, x^{2} − 3 равно 1 или −1, а x равен 2, −2, √2 или −√2.' },
  },
  {
    id: 'imo',
    from: { en: 'The first International Mathematical Olympiad, Romania, 1959', ru: 'Первая Международная математическая олимпиада, Румыния, 1959' },
    math: [root(x, plus, inner) + plus + root(x, minus, inner) + is + n(2)],
    ask: { en: 'Find x.', ru: 'Найди x.' },
    answer: 1.5,
    hint: { en: 'Square both sides, and be careful with the square root of a square.', ru: 'Возведи обе части в квадрат и осторожнее с корнем из квадрата.' },
    solution: { en: 'Squared, it is 2x + 2√(x^{2} − 2x + 1) = 4. Under the root is (x − 1)^{2}, so x + |x − 1| = 2. If x is less than 1, this says 1 = 2, which can’t be. Otherwise 2x − 1 = 2, and x = 3/2.', ru: 'После возведения в квадрат: 2x + 2√(x^{2} − 2x + 1) = 4. Под корнем (x − 1)^{2}, поэтому x + |x − 1| = 2. Если x меньше 1, получается 1 = 2, а так не бывает. Иначе 2x − 1 = 2, и x = 3/2.' },
  },
]

/** "x = 3/2", "1,5", "2^12", "√2", "4,096" → a number; anything else → null. */
export function read(typed: string): number | null {
  const s = typed.toLowerCase().replace(/\s/g, '').replace(/[−–]/g, '-').replace(/^[xх]=/, '').replace(/^(-?)sqrt\(?([\d.,]+)\)?$/, '$1√$2')
  const m = /^(-?)(√?)([\d.,]+)(?:([/^])([\d.,]+))?$/.exec(s)
  if (!m) return null
  const num = (w: string) => Number(/^[1-9]\d{0,2}(,\d{3})+$/.test(w) ? w.replaceAll(',', '') : w.replace(',', '.') || NaN)
  const a = m[2] ? Math.sqrt(num(m[3])) : num(m[3]), b = m[5] === undefined ? 1 : num(m[5])
  const v = (m[1] ? -1 : 1) * (m[4] === '^' ? a ** b : a / b)
  return Number.isFinite(v) ? v : null
}
/** `near` is the reply to a wrong answer, if there is a special one. */
export function check(p: Problem, value: number): { right: boolean; near?: L } {
  if (Math.abs(value - p.answer) < 1e-6) return { right: true }
  return { right: false, near: p.near?.find((w) => w.at.some((v) => Math.abs(value - v) < 0.006))?.say }
}
