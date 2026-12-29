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
    ask: { en: 'Find x.', ru: 'Найди x.', he: 'מצאו את x.', fr: 'Trouve x.' },
    answer: 5,
    hint: { en: 'What do you have to add to 7 to get 12?', ru: 'Сколько нужно прибавить к 7, чтобы получить 12?', he: 'כמה צריך להוסיף ל־7 כדי לקבל 12?', fr: 'Que faut-il ajouter à 7 pour obtenir 12 ?' },
    solution: { en: 'Take 7 away from both sides: x = 12 − 7 = 5.', ru: 'Вычти 7 из обеих частей: x = 12 − 7 = 5.', he: 'החסירו 7 משני האגפים: \u2066x = 12 − 7 = 5\u2069.', fr: 'Enlève 7 des deux côtés : x = 12 − 7 = 5.' },
  },
  {
    id: 'two-steps',
    math: [n(3) + x + minus + n(4) + is + n(17)],
    ask: { en: 'Find x.', ru: 'Найди x.', he: 'מצאו את x.', fr: 'Trouve x.' },
    answer: 7,
    hint: { en: 'First get rid of the 4, then of the 3.', ru: 'Сначала избавься от 4, потом от 3.', he: 'קודם היפטרו מה־4, ואחר כך מה־3.', fr: 'Débarrasse-toi d’abord du 4, puis du 3.' },
    solution: { en: 'Add 4 to both sides: 3x = 21. Divide by 3: x = 7.', ru: 'Прибавь 4 к обеим частям: 3x = 21. Раздели на 3: x = 7.', he: 'הוסיפו 4 לשני האגפים: \u20663x = 21\u2069. חלקו ב־3: \u2066x = 7\u2069.', fr: 'Ajoute 4 des deux côtés : 3x = 21. Divise par 3 : x = 7.' },
  },
  {
    id: 'both-sides',
    math: [n(7) + x + minus + n(5) + is + n(3) + x + plus + n(19)],
    ask: { en: 'Find x.', ru: 'Найди x.', he: 'מצאו את x.', fr: 'Trouve x.' },
    answer: 6,
    hint: { en: 'Gather everything with x on one side and the numbers on the other.', ru: 'Собери всё с x с одной стороны, а числа с другой.', he: 'אספו את כל מה שיש בו x באגף אחד ואת המספרים באגף השני.', fr: 'Rassemble tout ce qui contient x d’un côté et les nombres de l’autre.' },
    solution: { en: 'Take 3x away and add 5: 4x = 24, so x = 6.', ru: 'Вычти 3x и прибавь 5: 4x = 24, значит, x = 6.', he: 'החסירו \u20663x\u2069 והוסיפו 5: \u20664x = 24\u2069, ולכן \u2066x = 6\u2069.', fr: 'Enlève 3x et ajoute 5 : 4x = 24, donc x = 6.' },
  },
  {
    id: 'rhind',
    from: { en: 'The Rhind papyrus, Egypt, about 1550 BC', ru: 'Папирус Ринда, Египет, около 1550 года до н. э.', he: 'פפירוס רינד, מצרים, בערך 1550 לפנה״ס', fr: 'Le papyrus Rhind, Égypte, vers 1550 av. J.-C.' },
    math: [x + plus + part(7) + is + n(19)],
    ask: { en: 'A quantity and its seventh make 19 together. What is the quantity? A fraction is fine.', ru: 'Количество и его седьмая часть вместе дают 19. Чему равно количество? Можно дробью.', he: 'כמות והשביעית שלה הן יחד 19. מהי הכמות? אפשר בשבר.', fr: 'Une quantité et son septième font ensemble 19. Quelle est cette quantité ? Une fraction convient.' },
    answer: 133 / 8,
    hint: { en: 'Together it is eight sevenths of x.', ru: 'Вместе это восемь седьмых от x.', he: 'יחד זה שמונה שביעיות של x.', fr: 'Ensemble, cela fait huit septièmes de x.' },
    solution: { en: '8x/7 = 19, so x = 19 · 7/8 = 133/8 = 16.625. The Egyptian scribe wrote it as 16 + 1/2 + 1/8.', ru: '8x/7 = 19, поэтому x = 19 · 7/8 = 133/8 = 16,625. Египетский писец записал это как 16 + 1/2 + 1/8.', he: '\u20668x/7 = 19\u2069, ולכן \u2066x = 19 · 7/8 = 133/8 = 16.625\u2069. הסופר המצרי כתב זאת כך: \u206616 + 1/2 + 1/8\u2069.', fr: '8x/7 = 19, donc x = 19 · 7/8 = 133/8 = 16,625. Le scribe égyptien l’a écrit 16 + 1/2 + 1/8.' },
  },
  {
    id: 'diophantus',
    from: { en: 'The riddle of Diophantus’ age, Greek Anthology', ru: 'Загадка о возрасте Диофанта, Греческая антология', he: 'חידת גילו של דיופנטוס, האנתולוגיה היוונית', fr: 'L’énigme de l’âge de Diophante, Anthologie grecque' },
    math: [part(6) + plus + part(12) + plus + part(7) + plus + n(5) + plus + part(2) + plus + n(4) + is + x],
    ask: { en: 'A sixth of his life he was a boy, after a twelfth more he grew a beard, after a seventh he married, and five years later he had a son. The son lived half as long as his father, who died four years after him. How long did Diophantus live?', ru: 'Шестую часть жизни он был ребёнком, ещё через двенадцатую у него выросла борода, ещё через седьмую он женился, а через пять лет родился сын. Сын прожил вдвое меньше отца, и отец пережил его на четыре года. Сколько лет прожил Диофант?', he: 'שישית מחייו היה ילד, אחרי עוד חלק שנים־עשר צימח זקן, אחרי עוד שביעית התחתן, וכעבור חמש שנים נולד לו בן. הבן חי מחצית משנות אביו, והאב מת ארבע שנים אחריו. כמה שנים חי דיופנטוס?', fr: 'Il fut enfant pendant un sixième de sa vie ; après un douzième de plus, sa barbe poussa ; après un septième, il se maria, et cinq ans plus tard il eut un fils. Le fils vécut moitié moins que son père, qui mourut quatre ans après lui. Combien de temps vécut Diophante ?' },
    answer: 84,
    hint: { en: 'Bring the fractions to 84ths.', ru: 'Приведи дроби к знаменателю 84.', he: 'הביאו את השברים למכנה 84.', fr: 'Mets les fractions sur 84.' },
    solution: { en: 'The fractions add up to 14/84 + 7/84 + 12/84 + 42/84 = 75/84. The other 9/84 of his life are 5 + 4 = 9 years, so he lived 84 years.', ru: 'Дроби в сумме дают 14/84 + 7/84 + 12/84 + 42/84 = 75/84. Остальные 9/84 жизни это 5 + 4 = 9 лет, значит, прожил он 84 года.', he: 'סכום השברים הוא \u206614/84 + 7/84 + 12/84 + 42/84 = 75/84\u2069. \u20669/84\u2069 הנותרים מחייו הם \u20665 + 4 = 9\u2069 שנים, ולכן חי 84 שנים.', fr: 'La somme des fractions est 14/84 + 7/84 + 12/84 + 42/84 = 75/84. Les 9/84 restants font 5 + 4 = 9 ans : il a donc vécu 84 ans.' },
  },
  {
    id: 'sunzi',
    from: { en: 'Pheasants and rabbits, “Sunzi Suanjing”, China, about 1,600 years ago', ru: 'Фазаны и кролики, «Сунь-цзы суаньцзин», Китай, около 1600 лет назад', he: 'פסיונים וארנבות, ״סון־דזה סואן־ג׳ינג״, סין, לפני כ־1,600 שנה', fr: 'Faisans et lapins, « Sunzi Suanjing », Chine, il y a environ 1 600 ans' },
    math: [x + plus + y + is + n(35), n(2) + x + plus + n(4) + y + is + n(94)],
    ask: { en: 'Pheasants and rabbits sit in one cage: 35 heads and 94 legs. How many rabbits are there?', ru: 'В одной клетке сидят фазаны и кролики: 35 голов и 94 ноги. Сколько там кроликов?', he: 'פסיונים וארנבות יושבים בכלוב אחד: 35 ראשים ו־94 רגליים. כמה ארנבות יש?', fr: 'Des faisans et des lapins sont dans une cage : 35 têtes et 94 pattes. Combien y a-t-il de lapins ?' },
    answer: 12,
    near: [{ at: [23], say: { en: 'That is the number of pheasants.', ru: 'Столько там фазанов.', he: 'זה מספר הפסיונים.', fr: 'Ça, c’est le nombre de faisans.' } }],
    hint: { en: 'What if every rabbit lifted two of its paws?', ru: 'А если бы каждый кролик поднял две лапы?', he: 'ומה אם כל ארנבת תרים שתי כפות?', fr: 'Et si chaque lapin levait deux pattes ?' },
    solution: { en: 'Then there would be 35 · 2 = 70 legs on the floor. The other 94 − 70 = 24 are lifted paws, two for each rabbit: 12 rabbits.', ru: 'Тогда на полу осталось бы 35 · 2 = 70 ног. Остальные 94 − 70 = 24 это поднятые лапы, по две на кролика: 12 кроликов.', he: 'אז יישארו על הרצפה \u206635 · 2 = 70\u2069 רגליים. \u206694 − 70 = 24\u2069 הנותרות הן כפות מורמות, שתיים לכל ארנבת: 12 ארנבות.', fr: 'Il resterait alors 35 · 2 = 70 pattes au sol. Les 94 − 70 = 24 autres sont levées, deux par lapin : 12 lapins.' },
  },
  {
    id: 'quadratic',
    math: [x2 + minus + n(5) + x + plus + n(6) + is + n(0)],
    ask: { en: 'There are two solutions. What is the larger one?', ru: 'Корней два. Какой больше?', he: 'יש שני פתרונות. מהו הגדול?', fr: 'Il y a deux solutions. Quelle est la plus grande ?' },
    answer: 3,
    near: [{ at: [2], say: { en: 'That is a solution, but there is a larger one.', ru: 'Это корень, но есть и побольше.', he: 'זה פתרון, אבל יש גדול ממנו.', fr: 'C’est une solution, mais il y en a une plus grande.' } }],
    hint: { en: 'Which two numbers add up to 5 and multiply to 6?', ru: 'Какие два числа в сумме дают 5, а в произведении 6?', he: 'אילו שני מספרים נותנים סכום 5 ומכפלה 6?', fr: 'Quels sont les deux nombres dont la somme est 5 et le produit 6 ?' },
    solution: { en: 'They are 2 and 3, so it is (x − 2)(x − 3) = 0, and x is 2 or 3.', ru: 'Это 2 и 3, поэтому (x − 2)(x − 3) = 0, и x равен 2 или 3.', he: 'אלה 2 ו־3, ולכן \u2066(x − 2)(x − 3) = 0\u2069, ו־x הוא 2 או 3.', fr: 'Ce sont 2 et 3, donc (x − 2)(x − 3) = 0, et x vaut 2 ou 3.' },
  },
  {
    id: 'khwarizmi',
    from: { en: 'Al-Khwarizmi, the book that gave algebra its name, about 820', ru: 'Аль-Хорезми, книга, давшая имя алгебре, около 820 года', he: 'אל־ח׳ואריזמי, הספר שנתן לאלגברה את שמה, בערך 820', fr: 'Al-Khwarizmi, le livre qui a donné son nom à l’algèbre, vers 820' },
    math: [x2 + plus + n(10) + x + is + n(39)],
    ask: { en: 'Find the positive solution. He didn’t believe in the other one.', ru: 'Найди положительный корень. Другой он не признавал.', he: 'מצאו את הפתרון החיובי. בשני הוא לא האמין.', fr: 'Trouve la solution positive. Il ne croyait pas à l’autre.' },
    answer: 3,
    near: [{ at: [-13], say: { en: 'That is the solution he left out. What is the positive one?', ru: 'Это тот самый корень, о котором он умолчал. А положительный?', he: 'זה הפתרון שהוא השמיט. ומהו החיובי?', fr: 'C’est la solution qu’il a laissée de côté. Et la positive ?' } }],
    hint: { en: 'Add 25 to both sides, and the left one becomes a perfect square.', ru: 'Прибавь к обеим частям 25, и слева получится полный квадрат.', he: 'הוסיפו 25 לשני האגפים, והאגף השמאלי יהפוך לריבוע שלם.', fr: 'Ajoute 25 des deux côtés, et celui de gauche devient un carré parfait.' },
    solution: { en: 'x^{2} + 10x + 25 = 64 is (x + 5)^{2} = 64, so x + 5 = 8 and x = 3. He did the same by adding corners to a real square.', ru: 'x^{2} + 10x + 25 = 64 это (x + 5)^{2} = 64, поэтому x + 5 = 8 и x = 3. Он делал то же самое, пририсовывая уголки к настоящему квадрату.', he: '\u2066x^{2} + 10x + 25 = 64\u2069 זה \u2066(x + 5)^{2} = 64\u2069, ולכן \u2066x + 5 = 8\u2069 ו־\u2066x = 3\u2069. הוא עשה את אותו הדבר כשהוסיף פינות לריבוע אמיתי.', fr: 'x^{2} + 10x + 25 = 64, c’est (x + 5)^{2} = 64, donc x + 5 = 8 et x = 3. Il faisait la même chose en ajoutant des coins à un vrai carré.' },
  },
  {
    id: 'powers',
    math: [sup(n(4), x) + is + n(32)],
    ask: { en: 'Find x.', ru: 'Найди x.', he: 'מצאו את x.', fr: 'Trouve x.' },
    answer: 2.5,
    near: [{ at: [8], say: { en: '4 times 8 is 32, but here x is an exponent.', ru: '4 умножить на 8 будет 32, но здесь x это показатель степени.', he: '4 כפול 8 זה 32, אבל כאן x הוא מעריך.', fr: '4 fois 8 font 32, mais ici x est un exposant.' } }],
    hint: { en: 'Both 4 and 32 are powers of 2.', ru: 'И 4, и 32 это степени двойки.', he: 'גם 4 וגם 32 הם חזקות של 2.', fr: '4 et 32 sont tous les deux des puissances de 2.' },
    solution: { en: '4 = 2^{2} and 32 = 2^{5}, so 2^{2x} = 2^{5}, 2x = 5 and x = 5/2.', ru: '4 = 2^{2}, а 32 = 2^{5}, поэтому 2^{2x} = 2^{5}, 2x = 5 и x = 5/2.', he: '\u20664 = 2^{2}\u2069 ו־\u206632 = 2^{5}\u2069, ולכן \u20662^{2x} = 2^{5}\u2069, \u20662x = 5\u2069 ו־\u2066x = 5/2\u2069.', fr: '4 = 2^{2} et 32 = 2^{5}, donc 2^{2x} = 2^{5}, 2x = 5 et x = 5/2.' },
  },
  {
    id: 'bees',
    from: { en: 'Bhaskara, “Lilavati”, India, 1150', ru: 'Бхаскара, «Лилавати», Индия, 1150', he: 'בהסקרה, ״לילאוואטי״, הודו, 1150', fr: 'Bhaskara, « Lilavati », Inde, 1150' },
    math: [root(part(2)) + plus + over(row(n(8), x), n(9)) + plus + n(2) + is + x],
    ask: { en: 'The square root of half a swarm of bees flew to the jasmine, eight ninths stayed behind, and two were left at a lotus. How many bees are there?', ru: 'Корень из половины пчелиного роя улетел к жасмину, восемь девятых остались на месте, и ещё две пчелы у лотоса. Сколько всего пчёл?', he: 'השורש הריבועי של חצי נחיל דבורים עף אל היסמין, שמונה תשיעיות נשארו מאחור, ושתיים נותרו ליד הלוטוס. כמה דבורים יש?', fr: 'La racine carrée de la moitié d’un essaim s’envola vers le jasmin, huit neuvièmes restèrent en arrière, et deux abeilles demeurèrent près d’un lotus. Combien y a-t-il d’abeilles ?' },
    answer: 72,
    near: [{ at: [4.5], say: { en: 'Half a bee? Check it in the first equation.', ru: 'Полпчелы? Проверь в самом уравнении.', he: 'חצי דבורה? בדקו במשוואה הראשונה.', fr: 'Une demi-abeille ? Vérifie dans la première équation.' } }],
    hint: { en: 'Half of the swarm is a square. Try x = 2y^{2}.', ru: 'Половина роя это квадрат. Попробуй x = 2y^{2}.', he: 'חצי הנחיל הוא ריבוע. נסו \u2066x = 2y^{2}\u2069.', fr: 'La moitié de l’essaim est un carré. Essaie x = 2y^{2}.' },
    solution: { en: 'With x = 2y^{2} it is y + 16y^{2}/9 + 2 = 2y^{2}, or 2y^{2} − 9y − 18 = 0. Then y = 6 (the other one is negative), and x = 2 · 36 = 72: 6 + 64 + 2.', ru: 'Если x = 2y^{2}, то y + 16y^{2}/9 + 2 = 2y^{2}, то есть 2y^{2} − 9y − 18 = 0. Тогда y = 6 (второй корень отрицательный), и x = 2 · 36 = 72: 6 + 64 + 2.', he: 'אם \u2066x = 2y^{2}\u2069, אז \u2066y + 16y^{2}/9 + 2 = 2y^{2}\u2069, כלומר \u20662y^{2} − 9y − 18 = 0\u2069. מכאן \u2066y = 6\u2069 (הפתרון השני שלילי), ו־\u2066x = 2 · 36 = 72\u2069: \u20666 + 64 + 2\u2069.', fr: 'Avec x = 2y^{2}, on a y + 16y^{2}/9 + 2 = 2y^{2}, soit 2y^{2} − 9y − 18 = 0. Alors y = 6 (l’autre est négatif), et x = 2 · 36 = 72 : 6 + 64 + 2.' },
  },
  {
    id: 'sat',
    from: { en: 'An official SAT practice test, USA', ru: 'Официальный пробный SAT, США', he: 'מבחן תרגול רשמי של ה־SAT, ארה״ב', fr: 'Un test d’entraînement officiel du SAT, États-Unis' },
    math: [n(3) + x + minus + y + is + n(12), `<mfrac>${sup(n(8), x)}${sup(n(2), y)}</mfrac>` + is + o('?')],
    ask: { en: 'What is the fraction equal to?', ru: 'Чему равна дробь?', he: 'למה שווה השבר?', fr: 'À quoi est égale la fraction ?' },
    answer: 2 ** 12,
    near: [{ at: [12], say: { en: '12 is the exponent. What is the number itself?', ru: '12 это показатель степени. А само число?', he: '12 הוא המעריך. ומהו המספר עצמו?', fr: '12, c’est l’exposant. Et le nombre lui-même ?' } }],
    hint: { en: '8 is a power of 2 as well.', ru: '8 тоже степень двойки.', he: 'גם 8 הוא חזקה של 2.', fr: '8 est aussi une puissance de 2.' },
    solution: { en: '8 = 2^{3}, so 8^{x} = 2^{3x}. To divide powers of two, subtract the exponents: 2^{3x − y} = 2^{12} = 4096. There is no need to know x and y themselves.', ru: '8 = 2^{3}, поэтому 8^{x} = 2^{3x}. При делении степеней двойки показатели вычитаются: 2^{3x − y} = 2^{12} = 4096. Сами x и y знать не нужно.', he: '\u20668 = 2^{3}\u2069, ולכן \u20668^{x} = 2^{3x}\u2069. כשמחלקים חזקות של 2, מחסירים את המעריכים: \u20662^{3x − y} = 2^{12} = 4096\u2069. אין צורך לדעת מהם x ו־y עצמם.', fr: '8 = 2^{3}, donc 8^{x} = 2^{3x}. Pour diviser des puissances de deux, on soustrait les exposants : 2^{3x − y} = 2^{12} = 4096. Inutile de connaître x et y.' },
  },
  {
    id: 'cardano',
    from: { en: 'Gerolamo Cardano, “Ars Magna”, 1545', ru: 'Джероламо Кардано, «Великое искусство», 1545', he: 'ג׳ירולמו קרדאנו, ״ארס מגנה״, 1545', fr: 'Jérôme Cardan, « Ars Magna », 1545' },
    math: [sup(x, n(3)) + plus + n(6) + x + is + n(20)],
    ask: { en: 'Find the real solution.', ru: 'Найди действительный корень.', he: 'מצאו את הפתרון הממשי.', fr: 'Trouve la solution réelle.' },
    answer: 2,
    hint: { en: 'The bigger x is, the bigger the left side, so there is only one real solution. Try small whole numbers.', ru: 'Чем больше x, тем больше левая часть, поэтому действительный корень только один. Попробуй небольшие целые числа.', he: 'ככל ש־x גדול יותר, האגף השמאלי גדול יותר, ולכן יש רק פתרון ממשי אחד. נסו מספרים שלמים קטנים.', fr: 'Plus x est grand, plus le côté gauche est grand : il n’y a donc qu’une solution réelle. Essaie de petits nombres entiers.' },
    solution: { en: '2^{3} + 6 · 2 = 8 + 12 = 20. Cardano’s own formula gives ∛(√108 + 10) − ∛(√108 − 10), which is also 2, though it hides it well.', ru: '2^{3} + 6 · 2 = 8 + 12 = 20. Формула самого Кардано даёт ∛(√108 + 10) − ∛(√108 − 10), и это тоже 2, хотя сразу не скажешь.', he: '\u20662^{3} + 6 · 2 = 8 + 12 = 20\u2069. הנוסחה של קרדאנו עצמו נותנת \u2066∛(√108 + 10) − ∛(√108 − 10)\u2069, וגם זה 2, אף שהיא מסתירה את זה היטב.', fr: '2^{3} + 6 · 2 = 8 + 12 = 20. La formule de Cardan donne ∛(√108 + 10) − ∛(√108 − 10), qui vaut aussi 2, même si elle le cache bien.' },
  },
  {
    id: 'aime',
    from: { en: 'AIME, the American invitational exam, 1983', ru: 'AIME, американская олимпиада, 1983', he: 'תחרות המתמטיקה האמריקאית AIME, 1983', fr: 'AIME, le concours américain sur invitation, 1983' },
    math: [x2 + plus + n(18) + x + plus + n(30) + is + n(2) + root(x2, plus, n(18), x, plus, n(45))],
    ask: { en: 'What do you get if you multiply all the real solutions?', ru: 'Чему равно произведение всех действительных корней?', he: 'מה מתקבל אם מכפילים את כל הפתרונות הממשיים?', fr: 'Qu’obtient-on en multipliant toutes les solutions réelles ?' },
    answer: 20,
    near: [{ at: [36, 720], say: { en: 'Close. A square root is never negative, so one of the two cases drops out.', ru: 'Почти. Квадратный корень не бывает отрицательным, поэтому один из двух случаев отпадает.', he: 'קרוב. שורש ריבועי אף פעם לא שלילי, ולכן אחד משני המקרים נופל.', fr: 'Presque. Une racine carrée n’est jamais négative, donc l’un des deux cas tombe.' } }],
    hint: { en: 'Almost the same thing stands on both sides. Call the whole square root y.', ru: 'Слева и справа стоит почти одно и то же. Обозначь весь квадратный корень буквой y.', he: 'כמעט אותו דבר מופיע בשני האגפים. סמנו את השורש כולו באות y.', fr: 'Il y a presque la même chose des deux côtés. Appelle y la racine tout entière.' },
    solution: { en: 'With y for the square root, the left side is y^{2} − 15, so y^{2} − 2y − 15 = 0 and y is 5 or −3. A square root can’t be −3, so x^{2} + 18x + 45 = 25, that is x^{2} + 18x + 20 = 0. It has two real solutions, and their product is the last number, 20.', ru: 'Если корень это y, то слева y^{2} − 15. Значит, y^{2} − 2y − 15 = 0, и y равен 5 или −3. Корень не может быть равен −3, поэтому x^{2} + 18x + 45 = 25, то есть x^{2} + 18x + 20 = 0. Действительных корней два, а их произведение равно свободному члену, 20.', he: 'אם השורש הוא y, האגף השמאלי הוא \u2066y^{2} − 15\u2069, ולכן \u2066y^{2} − 2y − 15 = 0\u2069, ו־y הוא 5 או \u2066−3\u2069. שורש לא יכול להיות \u2066−3\u2069, ולכן \u2066x^{2} + 18x + 45 = 25\u2069, כלומר \u2066x^{2} + 18x + 20 = 0\u2069. יש לה שני פתרונות ממשיים, והמכפלה שלהם היא המספר האחרון, 20.', fr: 'Si la racine est y, le côté gauche est y^{2} − 15, donc y^{2} − 2y − 15 = 0 et y vaut 5 ou −3. Une racine ne peut pas valoir −3, donc x^{2} + 18x + 45 = 25, soit x^{2} + 18x + 20 = 0. Il y a deux solutions réelles, et leur produit est le dernier nombre, 20.' },
  },
  {
    id: 'iit',
    from: { en: 'Entrance exam of the Indian Institutes of Technology, 1985', ru: 'Вступительный экзамен в Индийские технологические институты, 1985', he: 'מבחן הכניסה למכונים הטכנולוגיים של הודו, 1985', fr: 'Concours d’entrée des Instituts indiens de technologie, 1985' },
    math: [pair(plus) + plus + pair(minus) + is + n(10)],
    ask: { en: 'There are four real solutions. What is the largest?', ru: 'Действительных корней четыре. Какой самый большой?', he: 'יש ארבעה פתרונות ממשיים. מהו הגדול ביותר?', fr: 'Il y a quatre solutions réelles. Quelle est la plus grande ?' },
    answer: 2,
    near: [{ at: [-2, Math.SQRT2, -Math.SQRT2], say: { en: 'That is a solution, but there is a larger one.', ru: 'Это корень, но есть и побольше.', he: 'זה פתרון, אבל יש גדול ממנו.', fr: 'C’est une solution, mais il y en a une plus grande.' } }],
    hint: { en: 'Multiply 5 + 2√6 by 5 − 2√6.', ru: 'Умножь 5 + 2√6 на 5 − 2√6.', he: 'הכפילו \u20665 + 2√6\u2069 ב־\u20665 − 2√6\u2069.', fr: 'Multiplie 5 + 2√6 par 5 − 2√6.' },
    solution: { en: 'The product is 25 − 24 = 1, so the second power is one divided by the first. Call the first y: y + 1/y = 10, and y = 5 + 2√6 or 5 − 2√6. So x^{2} − 3 is 1 or −1, and x is 2, −2, √2 or −√2.', ru: 'Произведение равно 25 − 24 = 1, поэтому вторая степень это единица, делённая на первую. Пусть первая y: y + 1/y = 10, и y = 5 + 2√6 или 5 − 2√6. Значит, x^{2} − 3 равно 1 или −1, а x равен 2, −2, √2 или −√2.', he: 'המכפלה היא \u206625 − 24 = 1\u2069, ולכן החזקה השנייה היא אחת חלקי הראשונה. סמנו את הראשונה y: \u2066y + 1/y = 10\u2069, ו־\u2066y = 5 + 2√6\u2069 או \u20665 − 2√6\u2069. לכן \u2066x^{2} − 3\u2069 הוא 1 או \u2066−1\u2069, ו־x הוא \u20662\u2069, \u2066−2\u2069, \u2066√2\u2069 או \u2066−√2\u2069.', fr: 'Le produit vaut 25 − 24 = 1, donc la seconde puissance est l’inverse de la première. Appelle la première y : y + 1/y = 10, et y = 5 + 2√6 ou 5 − 2√6. Donc x^{2} − 3 vaut 1 ou −1, et x vaut 2, −2, √2 ou −√2.' },
  },
  {
    id: 'imo',
    from: { en: 'The first International Mathematical Olympiad, Romania, 1959', ru: 'Первая Международная математическая олимпиада, Румыния, 1959', he: 'האולימפיאדה הבינלאומית הראשונה במתמטיקה, רומניה, 1959', fr: 'La première Olympiade internationale de mathématiques, Roumanie, 1959' },
    math: [root(x, plus, inner) + plus + root(x, minus, inner) + is + n(2)],
    ask: { en: 'Find x.', ru: 'Найди x.', he: 'מצאו את x.', fr: 'Trouve x.' },
    answer: 1.5,
    hint: { en: 'Square both sides, and be careful with the square root of a square.', ru: 'Возведи обе части в квадрат и осторожнее с корнем из квадрата.', he: 'העלו את שני האגפים בריבוע, והיזהרו עם שורש של ריבוע.', fr: 'Élève les deux côtés au carré, et attention à la racine d’un carré.' },
    solution: { en: 'Squared, it is 2x + 2√(x^{2} − 2x + 1) = 4. Under the root is (x − 1)^{2}, so x + |x − 1| = 2. If x is less than 1, this says 1 = 2, which can’t be. Otherwise 2x − 1 = 2, and x = 3/2.', ru: 'После возведения в квадрат: 2x + 2√(x^{2} − 2x + 1) = 4. Под корнем (x − 1)^{2}, поэтому x + |x − 1| = 2. Если x меньше 1, получается 1 = 2, а так не бывает. Иначе 2x − 1 = 2, и x = 3/2.', he: 'אחרי העלאה בריבוע: \u20662x + 2√(x^{2} − 2x + 1) = 4\u2069. מתחת לשורש נמצא \u2066(x − 1)^{2}\u2069, ולכן \u2066x + |x − 1| = 2\u2069. אם x קטן מ־1, מתקבל \u20661 = 2\u2069, וזה לא ייתכן. אחרת \u20662x − 1 = 2\u2069, ו־\u2066x = 3/2\u2069.', fr: 'Au carré, cela donne 2x + 2√(x^{2} − 2x + 1) = 4. Sous la racine, il y a (x − 1)^{2}, donc x + |x − 1| = 2. Si x est inférieur à 1, on obtient 1 = 2, ce qui est impossible. Sinon 2x − 1 = 2, et x = 3/2.' },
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
