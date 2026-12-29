import type { L } from '../core/i18n'

/** Algebra from a warm-up to an olympiad, many of them famous. In the words, `^{…}` is an exponent. */
export type Problem = {
  id: string
  /** Where a famous one comes from. */
  from?: L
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
const over = (a: string, b: string) => `<mfrac>${a}${b}</mfrac>`, part = (k: number) => over(x, n(k))
const pair = (sign: string) => sup(row(o('('), n(5), sign, n(2), root(n(6)), o(')')), row(x2, minus, n(3)))

export const PROBLEMS: Problem[] = [
  {
    id: 'plus',
    math: [x + plus + n(7) + is + n(12)],
    ask: { en: 'Find x.', ru: 'Найди x.' },
    answer: 5,
    hint: { en: 'What do you have to add to 7 to get 12?', ru: 'Сколько нужно прибавить к 7, чтобы получить 12?' },
    solution: { en: 'Take 7 away from both sides: x = 12 − 7 = 5.', ru: 'Вычти 7 из обеих частей: x = 12 − 7 = 5.' },
  },
  {
    id: 'two-steps',
    math: [n(3) + x + minus + n(4) + is + n(17)],
    ask: { en: 'Find x.', ru: 'Найди x.' },
    answer: 7,
    hint: { en: 'First get rid of the 4, then of the 3.', ru: 'Сначала избавься от 4, потом от 3.' },
    solution: { en: 'Add 4 to both sides: 3x = 21. Divide by 3: x = 7.', ru: 'Прибавь 4 к обеим частям: 3x = 21. Раздели на 3: x = 7.' },
  },
  {
    id: 'both-sides',
    math: [n(7) + x + minus + n(5) + is + n(3) + x + plus + n(19)],
    ask: { en: 'Find x.', ru: 'Найди x.' },
    answer: 6,
    hint: { en: 'Gather everything with x on one side and the numbers on the other.', ru: 'Собери всё с x с одной стороны, а числа с другой.' },
    solution: { en: 'Take 3x away and add 5: 4x = 24, so x = 6.', ru: 'Вычти 3x и прибавь 5: 4x = 24, значит, x = 6.' },
  },
  {
    id: 'rhind',
    from: { en: 'The Rhind papyrus, Egypt, about 1550 BC', ru: 'Папирус Ринда, Египет, около 1550 года до н. э.' },
    math: [x + plus + part(7) + is + n(19)],
    ask: { en: 'A quantity and its seventh make 19 together. What is the quantity? A fraction is fine.', ru: 'Количество и его седьмая часть вместе дают 19. Чему равно количество? Можно дробью.' },
    answer: 133 / 8,
    hint: { en: 'Together it is eight sevenths of x.', ru: 'Вместе это восемь седьмых от x.' },
    solution: { en: '8x/7 = 19, so x = 19 · 7/8 = 133/8 = 16.625. The Egyptian scribe wrote it as 16 + 1/2 + 1/8.', ru: '8x/7 = 19, поэтому x = 19 · 7/8 = 133/8 = 16,625. Египетский писец записал это как 16 + 1/2 + 1/8.' },
  },
  {
    id: 'diophantus',
    from: { en: 'The riddle of Diophantus’ age, Greek Anthology', ru: 'Загадка о возрасте Диофанта, Греческая антология' },
    math: [part(6) + plus + part(12) + plus + part(7) + plus + n(5) + plus + part(2) + plus + n(4) + is + x],
    ask: { en: 'A sixth of his life he was a boy, after a twelfth more he grew a beard, after a seventh he married, and five years later he had a son. The son lived half as long as his father, who died four years after him. How long did Diophantus live?', ru: 'Шестую часть жизни он был ребёнком, ещё через двенадцатую у него выросла борода, ещё через седьмую он женился, а через пять лет родился сын. Сын прожил вдвое меньше отца, и отец пережил его на четыре года. Сколько лет прожил Диофант?' },
    answer: 84,
    hint: { en: 'Bring the fractions to 84ths.', ru: 'Приведи дроби к знаменателю 84.' },
    solution: { en: 'The fractions add up to 14/84 + 7/84 + 12/84 + 42/84 = 75/84. The other 9/84 of his life are 5 + 4 = 9 years, so he lived 84 years.', ru: 'Дроби в сумме дают 14/84 + 7/84 + 12/84 + 42/84 = 75/84. Остальные 9/84 жизни это 5 + 4 = 9 лет, значит, прожил он 84 года.' },
  },
  {
    id: 'sunzi',
    from: { en: 'Pheasants and rabbits, “Sunzi Suanjing”, China, about 1,600 years ago', ru: 'Фазаны и кролики, «Сунь-цзы суаньцзин», Китай, около 1600 лет назад' },
    math: [x + plus + y + is + n(35), n(2) + x + plus + n(4) + y + is + n(94)],
    ask: { en: 'Pheasants and rabbits sit in one cage: 35 heads and 94 legs. How many rabbits are there?', ru: 'В одной клетке сидят фазаны и кролики: 35 голов и 94 ноги. Сколько там кроликов?' },
    answer: 12,
    near: [{ at: [23], say: { en: 'That is the number of pheasants.', ru: 'Столько там фазанов.' } }],
    hint: { en: 'What if every rabbit lifted two of its paws?', ru: 'А если бы каждый кролик поднял две лапы?' },
    solution: { en: 'Then there would be 35 · 2 = 70 legs on the floor. The other 94 − 70 = 24 are lifted paws, two for each rabbit: 12 rabbits.', ru: 'Тогда на полу осталось бы 35 · 2 = 70 ног. Остальные 94 − 70 = 24 это поднятые лапы, по две на кролика: 12 кроликов.' },
  },
  {
    id: 'quadratic',
    math: [x2 + minus + n(5) + x + plus + n(6) + is + n(0)],
    ask: { en: 'There are two solutions. What is the larger one?', ru: 'Корней два. Какой больше?' },
    answer: 3,
    near: [{ at: [2], say: { en: 'That is a solution, but there is a larger one.', ru: 'Это корень, но есть и побольше.' } }],
    hint: { en: 'Which two numbers add up to 5 and multiply to 6?', ru: 'Какие два числа в сумме дают 5, а в произведении 6?' },
    solution: { en: 'They are 2 and 3, so it is (x − 2)(x − 3) = 0, and x is 2 or 3.', ru: 'Это 2 и 3, поэтому (x − 2)(x − 3) = 0, и x равен 2 или 3.' },
  },
  {
    id: 'khwarizmi',
    from: { en: 'Al-Khwarizmi, the book that gave algebra its name, about 820', ru: 'Аль-Хорезми, книга, давшая имя алгебре, около 820 года' },
    math: [x2 + plus + n(10) + x + is + n(39)],
    ask: { en: 'Find the positive solution. He didn’t believe in the other one.', ru: 'Найди положительный корень. Другой он не признавал.' },
    answer: 3,
    near: [{ at: [-13], say: { en: 'That is the solution he left out. What is the positive one?', ru: 'Это тот самый корень, о котором он умолчал. А положительный?' } }],
    hint: { en: 'Add 25 to both sides, and the left one becomes a perfect square.', ru: 'Прибавь к обеим частям 25, и слева получится полный квадрат.' },
    solution: { en: 'x^{2} + 10x + 25 = 64 is (x + 5)^{2} = 64, so x + 5 = 8 and x = 3. He did the same by adding corners to a real square.', ru: 'x^{2} + 10x + 25 = 64 это (x + 5)^{2} = 64, поэтому x + 5 = 8 и x = 3. Он делал то же самое, пририсовывая уголки к настоящему квадрату.' },
  },
  {
    id: 'powers',
    math: [sup(n(4), x) + is + n(32)],
    ask: { en: 'Find x.', ru: 'Найди x.' },
    answer: 2.5,
    near: [{ at: [8], say: { en: '4 times 8 is 32, but here x is an exponent.', ru: '4 умножить на 8 будет 32, но здесь x это показатель степени.' } }],
    hint: { en: 'Both 4 and 32 are powers of 2.', ru: 'И 4, и 32 это степени двойки.' },
    solution: { en: '4 = 2^{2} and 32 = 2^{5}, so 2^{2x} = 2^{5}, 2x = 5 and x = 5/2.', ru: '4 = 2^{2}, а 32 = 2^{5}, поэтому 2^{2x} = 2^{5}, 2x = 5 и x = 5/2.' },
  },
  {
    id: 'bees',
    from: { en: 'Bhaskara, “Lilavati”, India, 1150', ru: 'Бхаскара, «Лилавати», Индия, 1150' },
    math: [root(part(2)) + plus + over(row(n(8), x), n(9)) + plus + n(2) + is + x],
    ask: { en: 'The square root of half a swarm of bees flew to the jasmine, eight ninths stayed behind, and two were left at a lotus. How many bees are there?', ru: 'Корень из половины пчелиного роя улетел к жасмину, восемь девятых остались на месте, и ещё две пчелы у лотоса. Сколько всего пчёл?' },
    answer: 72,
    near: [{ at: [4.5], say: { en: 'Half a bee? Check it in the first equation.', ru: 'Полпчелы? Проверь в самом уравнении.' } }],
    hint: { en: 'Half of the swarm is a square. Try x = 2y^{2}.', ru: 'Половина роя это квадрат. Попробуй x = 2y^{2}.' },
    solution: { en: 'With x = 2y^{2} it is y + 16y^{2}/9 + 2 = 2y^{2}, or 2y^{2} − 9y − 18 = 0. Then y = 6 (the other one is negative), and x = 2 · 36 = 72: 6 + 64 + 2.', ru: 'Если x = 2y^{2}, то y + 16y^{2}/9 + 2 = 2y^{2}, то есть 2y^{2} − 9y − 18 = 0. Тогда y = 6 (второй корень отрицательный), и x = 2 · 36 = 72: 6 + 64 + 2.' },
  },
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

/** "x = 3/2", "1,5", "2^12", "√2" → what it can mean. "4,096" is two numbers, depending on the country; nothing readable → []. */
export function read(typed: string): number[] {
  const ways = /\d,\d{3}(?!\d)/.test(typed) ? [typed.replaceAll(',', ''), typed] : [typed]
  return ways.map(number).filter((v) => v !== null)
}
function number(typed: string): number | null {
  const s = typed.toLowerCase().replace(/\s/g, '').replace(/[−–]/g, '-').replace(/^[xх]=/, '').replace(/^(-?)sqrt\(?([\d.,]+)\)?$/, '$1√$2')
  const m = /^(-?)(√?)([\d.,]+)(?:([/^])([\d.,]+))?$/.exec(s)
  if (!m) return null
  const num = (w: string) => Number(w.replace(',', '.') || NaN)
  const a = m[2] ? Math.sqrt(num(m[3])) : num(m[3]), b = m[5] === undefined ? 1 : num(m[5])
  const v = (m[1] ? -1 : 1) * (m[4] === '^' ? a ** b : a / b)
  return Number.isFinite(v) ? v : null
}
/** `near` is the reply to a wrong answer, if there is a special one. */
export function check(p: Problem, values: number[]): { right: boolean; near?: L } {
  const close = (to: number, by: number) => values.some((v) => Math.abs(v - to) < by)
  if (close(p.answer, 1e-6)) return { right: true }
  return { right: false, near: p.near?.find((w) => w.at.some((v) => close(v, 0.006)))?.say }
}
