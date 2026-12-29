import type { L } from '../core/i18n'

/** The right answer is the first one; the page shuffles them. */
export type Question = { id: string; options: [string, string, string]; why: L }
export type Gap = Question & { /** `___` is the gap. */ text: string }
export type Tongue = { id: string; name: L; rtl?: boolean; gaps: Gap[] }

const gap = (id: string, text: string, options: [string, string, string], en: string, ru: string, he: string, fr: string): Gap => ({ id, text, options, why: { en, ru, he, fr } })

/** From easy to tricky in every language. */
export const TONGUES: Tongue[] = [
  {
    id: 'en', name: { en: 'English', ru: 'Английский', he: 'אנגלית', fr: 'Anglais' }, gaps: [
      gap('en1', 'She ___ coffee every morning.', ['drinks', 'drink', 'drinking'], 'With he, she and it the verb gets an -s.', 'После he, she и it глагол получает окончание -s.', 'אחרי he, she ו־it הפועל מקבל \u2066-s\u2069.', 'Après he, she et it, le verbe prend un -s.'),
      gap('en2', 'There isn’t ___ milk left.', ['any', 'some', 'no'], '“Any” goes with “not”. “No” would be a second negative.', 'С отрицанием идёт any. No было бы вторым отрицанием.', 'בשלילה משתמשים ב־any. המילה no הייתה שלילה שנייה.', 'Avec une négation, on met any. No serait une seconde négation.'),
      gap('en3', 'I have lived here ___ 2019.', ['since', 'for', 'from'], '“Since” is for the moment it began, “for” is for how long it has lasted.', 'Since говорит, когда всё началось, а for сколько это длится.', 'המילה since היא הרגע שבו זה התחיל, ו־for היא כמה זמן זה נמשך.', 'Since indique le début, for indique la durée.'),
      gap('en4', 'If it rains, we ___ at home.', ['will stay', 'would stay', 'stayed'], 'A real possibility: present after “if”, future in the other half.', 'Это вполне возможно: после if настоящее время, во второй части будущее.', 'זו אפשרות ממשית: הווה אחרי if, ועתיד בחצי השני.', 'C’est vraiment possible : présent après if, futur dans l’autre moitié.'),
      gap('en5', 'I’m looking forward to ___ you.', ['seeing', 'see', 'saw'], 'Here “to” is a preposition, so the verb after it ends in -ing.', 'Здесь to это предлог, поэтому глагол после него с -ing.', 'כאן to היא מילת יחס, ולכן הפועל שאחריה מסתיים ב־\u2066-ing\u2069.', 'Ici, to est une préposition, donc le verbe qui suit se termine en -ing.'),
      gap('en6', 'By the time we arrived, the film ___.', ['had started', 'has started', 'starts'], 'It happened before another moment in the past.', 'Это случилось раньше другого момента в прошлом.', 'זה קרה לפני רגע אחר בעבר.', 'Cela s’est passé avant un autre moment du passé.'),
      gap('en7', 'I wish I ___ more time.', ['had', 'have', 'will have'], 'After “I wish” the past form is used for what isn’t true now.', 'После I wish прошедшее время говорит о том, чего сейчас нет.', 'אחרי I wish צורת העבר מתארת מה שלא נכון עכשיו.', 'Après I wish, le passé exprime ce qui n’est pas vrai maintenant.'),
      gap('en8', 'Hardly ___ down when the phone rang.', ['had I sat', 'I had sat', 'I sat'], 'After “hardly” at the beginning the words change places, as in a question.', 'После hardly в начале предложения порядок слов как в вопросе.', 'אחרי hardly בתחילת המשפט סדר המילים מתהפך, כמו בשאלה.', 'Après hardly en début de phrase, les mots s’inversent, comme dans une question.'),
    ],
  },
  {
    id: 'es', name: { en: 'Spanish', ru: 'Испанский', he: 'ספרדית', fr: 'Espagnol' }, gaps: [
      gap('es1', 'Yo ___ de Colombia.', ['soy', 'estoy', 'tengo'], 'Where you are from is “ser”.', 'Откуда ты родом, говорят с глаголом ser.', 'מאיפה אתם אומרים עם ser.', 'L’origine se dit avec « ser ».'),
      gap('es2', 'La sopa ___ fría.', ['está', 'es', 'hay'], 'A state that changes is “estar”. The soup was hot a minute ago.', 'Изменчивое состояние это estar. Минуту назад суп был горячим.', 'מצב שמשתנה הוא estar. לפני דקה המרק היה חם.', 'Un état qui change, c’est « estar ». La soupe était chaude il y a une minute.'),
      gap('es3', 'Me ___ los gatos.', ['gustan', 'gusta', 'gusto'], 'The verb agrees with the cats: it is they who are pleasing.', 'Глагол согласуется с кошками: это они нравятся.', 'הפועל מתאים לחתולים: הם אלה שמוצאים חן.', 'Le verbe s’accorde avec les chats : ce sont eux qui plaisent.'),
      gap('es4', 'Este regalo es ___ ti.', ['para', 'a', 'de'], '“Para” is for the one who receives it.', 'Para указывает на того, кому подарок.', 'המילה para מציינת את מי שמקבל.', '« Para » désigne la personne qui reçoit.'),
      gap('es5', 'Cuando era niño, ___ al fútbol todos los días.', ['jugaba', 'jugué', 'juego'], 'A habit in the past is the imperfect.', 'Привычка в прошлом это imperfecto.', 'הרגל בעבר הוא imperfecto.', 'Une habitude au passé, c’est l’imparfait.'),
      gap('es6', 'Quiero que ___ conmigo.', ['vengas', 'vienes', 'venir'], 'Wanting somebody else to do something needs the subjunctive.', 'Когда хочешь, чтобы другой что-то сделал, нужен subjuntivo.', 'כשרוצים שמישהו אחר יעשה משהו, צריך subjuntivo.', 'Vouloir que quelqu’un d’autre fasse quelque chose demande le subjonctif.'),
      gap('es7', '¿El libro? Ya ___ lo di a Ana.', ['se', 'le', 'la'], '“Le” turns into “se” before “lo”.', 'Перед lo местоимение le превращается в se.', 'המילה le הופכת ל־se לפני lo, la, los, las.', '« Le » devient « se » devant lo, la, los, las.'),
      gap('es8', 'Si tuviera dinero, ___ por el mundo.', ['viajaría', 'viajaré', 'viajo'], 'An unreal condition: “tuviera” in one half, the conditional in the other.', 'Нереальное условие: в одной части tuviera, в другой условное наклонение.', 'תנאי לא ממשי: tuviera בחלק עם si, ו־viajaría בחלק השני.', 'Une condition irréelle : « tuviera » après « si », « viajaría » dans l’autre moitié.'),
    ],
  },
  {
    id: 'fr', name: { en: 'French', ru: 'Французский', he: 'צרפתית', fr: 'Français' }, gaps: [
      gap('fr1', '___ froid, ferme la fenêtre !', ['J’ai', 'Je suis', 'Je fais'], 'In French you “have” cold.', 'По-французски холод «имеют».', 'בצרפתית ״יש״ לכם קור, ואתם לא ״קרים״.', 'En français, on « a » froid, on ne l’« est » pas.'),
      gap('fr2', 'Nous allons ___ cinéma.', ['au', 'à le', 'en'], 'À and le melt into au.', 'À и le сливаются в au.', 'המילים à ו־le מתמזגות ל־au.', 'À et le se contractent en au.'),
      gap('fr3', 'Je ne mange pas ___ viande.', ['de', 'de la', 'une'], 'After “not” the article shrinks to de.', 'После отрицания от артикля остаётся только de.', 'אחרי שלילה התווית מתקצרת ל־de.', 'Après une négation, l’article se réduit à de.'),
      gap('fr4', 'Elle ___ arrivée hier.', ['est', 'a', 'va'], 'Arriver makes its past with être.', 'Прошедшее время от arriver строится с être.', 'הפועל arriver בונה את העבר עם être, ומתאים ל־elle.', 'Arriver forme son passé avec être, et s’accorde avec elle.'),
      gap('fr5', 'Du café ? Oui, j’___ veux bien.', ['en', 'y', 'ai'], 'En stands for “some of it”.', 'En заменяет «немного этого».', 'המילה en מחליפה את ״קצת מזה״.', '« En » remplace « un peu de ça ».'),
      gap('fr6', 'Il faut que tu ___ à l’heure.', ['sois', 'es', 'seras'], 'Il faut que asks for the subjunctive.', 'Il faut que требует subjonctif.', 'אחרי Il faut que בא subjonctif.', '« Il faut que » demande le subjonctif.'),
      gap('fr7', 'Les fleurs que j’ai ___ sont belles.', ['achetées', 'acheté', 'achetés'], 'What was bought stands before the verb, so the participle agrees with it: feminine, plural.', 'То, что куплено, стоит перед глаголом, поэтому причастие согласуется: женский род, множественное число.', 'מה שנקנה מופיע לפני הפועל, ולכן יש התאמה: fleurs היא נקבה ברבים.', 'Ce qui a été acheté est placé avant le verbe, donc on accorde : fleurs est au féminin pluriel.'),
      gap('fr8', 'Si j’avais su, j’___ attendu.', ['aurais', 'avais', 'aurai'], 'What would have happened: the past conditional.', 'То, что случилось бы: условное наклонение в прошлом.', 'מה היה קורה: plus-que-parfait אחרי si, ו־conditionnel passé בחלק השני.', 'Ce qui se serait passé : plus-que-parfait après « si », conditionnel passé dans l’autre moitié.'),
    ],
  },
  {
    id: 'he', name: { en: 'Hebrew', ru: 'Иврит', he: 'עברית', fr: 'Hébreu' }, rtl: true, gaps: [
      gap('he1', '___ גרה בתל אביב.', ['היא', 'הוא', 'הם'], 'גרה is the feminine form: she lives.', 'גרה это форма женского рода: она живёт.', 'גרה היא צורת הנקבה.', 'גרה est la forme féminine : elle habite.'),
      gap('he2', 'יש לי שתי ___.', ['אחיות', 'אחים', 'אחות'], 'שתי goes with feminine words in the plural: two sisters.', 'שתי идёт со словами женского рода во множественном числе: две сестры.', 'שתי באה עם מילים בנקבה ברבים.', 'שתי va avec les mots féminins au pluriel : deux sœurs.'),
      gap('he3', 'אני רואה ___ הילד.', ['את', 'של', 'על'], 'את comes before something definite that is being seen, taken, loved.', 'את ставится перед определённым предметом, который видят, берут, любят.', 'את באה לפני דבר מיודע שרואים, לוקחים או אוהבים.', 'את se place devant une chose définie que l’on voit, prend ou aime.'),
      gap('he4', 'אתמול ___ לים.', ['הלכתי', 'אלך', 'ללכת'], 'אתמול is yesterday, so the verb is in the past.', 'אתמול это вчера, поэтому глагол в прошедшем времени.', 'אתמול כבר עבר, ולכן הפועל בזמן עבר.', 'אתמול veut dire hier, donc le verbe est au passé.'),
      gap('he5', 'זה הספר ___ אתמול.', ['שקראתי', 'וקראתי', 'כשקראתי'], 'ש means “that”: the book that I read.', 'ש значит «который»: книга, которую я читал(а).', 'ש מחברת: הספר שאותו קראתי.', 'ש veut dire « que » : le livre que j’ai lu.'),
      gap('he6', 'קניתי ___ ספרים.', ['שלושה', 'שלוש', 'שלישי'], 'It’s the other way round from what you’d expect: with masculine words the number ends in ה.', 'Всё наоборот: со словами мужского рода числительное оканчивается на ה.', 'הפוך ממה שמצפים: עם מילים בזכר המספר מסתיים ב־ה.', 'C’est l’inverse de ce qu’on attend : avec les mots masculins, le nombre se termine par ה.'),
      gap('he7', 'היא ___ את הדלת.', ['פתחה', 'נפתחה', 'נפתח'], 'With את somebody does it. נפתחה means the door opened by itself.', 'С את кто-то это делает. נפתחה значит, что дверь открылась сама.', 'עם את מישהו עושה את הפעולה. נפתחה פירושו שהדלת נפתחה מעצמה.', 'Avec את, quelqu’un fait l’action. נפתחה veut dire que la porte s’est ouverte toute seule.'),
      gap('he8', 'אם ___ לנו זמן, היינו מטיילים יותר.', ['היה', 'יהיה', 'יש'], 'An unreal condition uses the past in both halves.', 'Нереальное условие: прошедшее время в обеих частях.', 'בתנאי לא ממשי משתמשים בעבר בשני החלקים.', 'Une condition irréelle met le passé dans les deux moitiés.'),
    ],
  },
  {
    id: 'ru', name: { en: 'Russian', ru: 'Русский', he: 'רוסית', fr: 'Russe' }, gaps: [
      gap('ru1', 'Я живу в ___.', ['Москве', 'Москва', 'Москву'], 'Where? The prepositional case. “В Москву” would be where to.', 'Где? Предложный падеж. «В Москву» отвечает на вопрос «куда».', 'איפה? יחסת המקום. ״В Москву״ עונה על השאלה ״לאן״.', 'Où ? Le prépositionnel. « В Москву » répondrait à « vers où ».'),
      gap('ru2', 'У меня нет ___.', ['времени', 'время', 'временем'], 'After “нет” comes the genitive.', 'После «нет» идёт родительный падеж.', 'אחרי ״нет״ באה יחסת הקניין (גניטיב).', 'Après « нет » vient le génitif.'),
      gap('ru3', 'На столе пять ___.', ['книг', 'книги', 'книга'], 'From five on: the genitive plural. Two, three and four take “книги”.', 'Начиная с пяти нужен родительный множественного. Две, три и четыре «книги».', 'מחמש והלאה: גניטיב ברבים. שתיים, שלוש וארבע מקבלות ״книги״.', 'À partir de cinq : le génitif pluriel. Deux, trois et quatre prennent « книги ».'),
      gap('ru4', 'Завтра я ___ тебе письмо.', ['напишу', 'написал', 'писать'], '“Завтра” is tomorrow. The perfective verb has a future without “буду”.', 'Завтра это будущее. У совершенного вида оно без «буду».', 'מחר הוא ״завтра״. לפועל בהיבט המושלם יש עתיד בלי ״буду״.', '« Завтра », c’est demain. Le verbe perfectif a un futur sans « буду ».'),
      gap('ru5', 'Каждый день она ___ на работу пешком.', ['ходит', 'идёт', 'пошла'], 'There and back, again and again: “ходить”. “Идти” is one way, now.', 'Туда и обратно, раз за разом: «ходить». «Идти» это в одну сторону и сейчас.', 'הלוך ושוב, פעם אחר פעם: ״ходить״. ״Идти״ זה בכיוון אחד, עכשיו.', 'Aller et retour, encore et encore : « ходить ». « Идти », c’est dans un seul sens, maintenant.'),
      gap('ru6', 'Я жду ___ уже час.', ['тебя', 'тебе', 'тобой'], '“Ждать” whom: тебя.', 'Ждать кого? Тебя.', 'מחכים (״ждать״) למי? тебя.', '« Ждать » qui ? тебя.'),
      gap('ru7', 'Мы уже ___ ужин, можно есть.', ['приготовили', 'готовили', 'готовим'], 'The result matters, so the verb is perfective.', 'Важен результат, поэтому вид совершенный.', 'התוצאה חשובה, ולכן הפועל בהיבט המושלם.', 'C’est le résultat qui compte, donc le verbe est perfectif.'),
      gap('ru8', 'Двадцать один ___ пришёл вовремя.', ['студент', 'студента', 'студентов'], 'After anything that ends in “один” the word stays singular, even after 21.', 'После всего, что кончается на «один», слово в единственном числе, даже после 21.', 'אחרי כל מספר שמסתיים ב״один״ המילה נשארת ביחיד, אפילו אחרי 21.', 'Après tout nombre qui finit par « один », le mot reste au singulier, même après 21.'),
    ],
  },
]

/** `text` in its own language, the answers in the visitor's. */
export type Friend = { id: string; tongue: L; text: string; rtl?: boolean; options: [L, L, L]; why: L }
export const FRIENDS: Friend[] = [
  { id: 'embarazada', tongue: { en: 'Spanish', ru: 'Испанский', he: 'ספרדית', fr: 'Espagnol' }, text: 'Estoy embarazada.',
    options: [{ en: 'I’m pregnant', ru: 'Я беременна', he: 'אני בהיריון', fr: 'Je suis enceinte' }, { en: 'I’m embarrassed', ru: 'Мне стыдно', he: 'אני במבוכה', fr: 'J’ai honte' }, { en: 'I’m tired', ru: 'Я устала', he: 'אין לי כוח', fr: 'Je suis fatiguée' }],
    why: { en: 'Not “embarrassed”, which is where many stories begin. That would be “me da vergüenza”.', ru: 'Похоже на английское embarrassed, «смущена», и с этого началось немало историй. Стыдно это «me da vergüenza».', he: 'זה דומה ל־embarrassed באנגלית, ״במבוכה״, ומכאן מתחילים הרבה סיפורים. מבוכה היא \u2066“me da vergüenza”\u2069.', fr: 'On pense à « embarrassée », et c’est ainsi que commencent bien des histoires. La honte, c’est « me da vergüenza ».' } },
  { id: 'librairie', tongue: { en: 'French', ru: 'Французский', he: 'צרפתית', fr: 'Français' }, text: 'une librairie',
    options: [{ en: 'a bookshop', ru: 'книжный магазин', he: 'חנות ספרים', fr: 'un magasin de livres' }, { en: 'a library', ru: 'библиотека', he: 'ספרייה', fr: 'un lieu où l’on emprunte des livres' }, { en: 'a bookshelf', ru: 'книжная полка', he: 'מדף ספרים', fr: 'une étagère à livres' }],
    why: { en: 'A library is “une bibliothèque”.', ru: 'Библиотека это «une bibliothèque», а library есть только в английском.', he: 'ספרייה (באנגלית library) היא \u2066“une bibliothèque”\u2069.', fr: 'Le piège est pour les anglophones : leur « library » est une bibliothèque.' } },
  { id: 'gift', tongue: { en: 'German', ru: 'Немецкий', he: 'גרמנית', fr: 'Allemand' }, text: 'das Gift',
    options: [{ en: 'poison', ru: 'яд', he: 'רעל', fr: 'du poison' }, { en: 'a present', ru: 'подарок', he: 'מתנה', fr: 'un cadeau' }, { en: 'talent', ru: 'талант', he: 'כישרון', fr: 'du talent' }],
    why: { en: 'A present is “das Geschenk”. Better not to mix them up.', ru: 'Подарок это «das Geschenk». Лучше не путать.', he: 'מתנה (באנגלית gift) היא \u2066“das Geschenk”\u2069. עדיף לא להתבלבל.', fr: 'Un cadeau (« gift » en anglais) se dit « das Geschenk ». Mieux vaut ne pas confondre.' } },
  { id: 'carpeta', tongue: { en: 'Spanish', ru: 'Испанский', he: 'ספרדית', fr: 'Espagnol' }, text: 'la carpeta',
    options: [{ en: 'a folder', ru: 'папка', he: 'תיקייה', fr: 'un dossier' }, { en: 'a carpet', ru: 'ковёр', he: 'שטיח', fr: 'un tapis' }, { en: 'a carpenter', ru: 'плотник', he: 'נגר', fr: 'un charpentier' }],
    why: { en: 'A carpet is “la alfombra”.', ru: 'Ковёр (по-английски carpet) это «la alfombra».', he: 'שטיח (באנגלית carpet) הוא \u2066“la alfombra”\u2069.', fr: 'Un tapis (« carpet » en anglais) se dit « la alfombra ».' } },
  { id: 'actuellement', tongue: { en: 'French', ru: 'Французский', he: 'צרפתית', fr: 'Français' }, text: 'Actuellement, je lis.',
    options: [{ en: 'at the moment', ru: 'сейчас', he: 'כרגע', fr: 'en ce moment' }, { en: 'actually', ru: 'на самом деле', he: 'למעשה', fr: 'en réalité' }, { en: 'every day', ru: 'каждый день', he: 'כל יום', fr: 'tous les jours' }],
    why: { en: '“Actually” is “en fait”.', ru: 'Английское actually, «на самом деле», по-французски «en fait».', he: '״למעשה״ (באנגלית actually) הוא \u2066“en fait”\u2069.', fr: 'Le piège est pour les anglophones : leur « actually » veut dire « en fait ».' } },
  { id: 'constipado', tongue: { en: 'Spanish, in Spain', ru: 'Испанский, в Испании', he: 'ספרדית, בספרד', fr: 'Espagnol, en Espagne' }, text: 'Estoy constipado.',
    options: [{ en: 'I have a cold', ru: 'У меня простуда', he: 'אני עם נזלת', fr: 'J’ai un rhume' }, { en: 'I’m constipated', ru: 'У меня запор', he: 'יש לי עצירות', fr: 'Je suis constipé' }, { en: 'I’m confused', ru: 'Я не понимаю', he: 'התבלבלתי', fr: 'Je ne comprends plus rien' }],
    why: { en: 'A tissue will do. The other one is “estreñido”.', ru: 'Хватит носового платка. Другая беда, похожая на английское constipated, это «estreñido».', he: 'מספיקה ממחטה. הבעיה השנייה, שדומה ל־constipated באנגלית, היא \u2066“estreñido”\u2069.', fr: 'Un mouchoir suffira. L’autre problème se dit « estreñido ».' } },
  { id: 'mi', tongue: { en: 'Hebrew', ru: 'Иврит', he: 'עברית', fr: 'Hébreu' }, text: 'מי זה?', rtl: true,
    options: [{ en: 'Who is it?', ru: 'Кто это?', he: 'מי זה?', fr: 'Qui est-ce ?' }, { en: 'Is it me?', ru: 'Это я?', he: 'זה אני?', fr: 'C’est moi ?' }, { en: 'Is it mine?', ru: 'Это моё?', he: 'זה שלי?', fr: 'C’est à moi ?' }],
    why: { en: 'It sounds like “me” but means “who”. And הוא, which sounds like “who”, means “he”, while היא, like “he”, means “she”.', ru: '«Ми» значит «кто». Для англичан это путаница: ми (me) это «кто», ху (who) это «он», а хи (he) это «она».', he: 'לדוברי אנגלית זה מבלבל: ״מי״ נשמע כמו me, ״הוא״ נשמע כמו who, ו״היא״ נשמע כמו he.', fr: 'On entend « mi », comme « me » en anglais, mais c’est « qui ». Et הוא, qui sonne comme « who », veut dire « il », tandis que היא, comme « he », veut dire « elle ».' } },
  { id: 'exito', tongue: { en: 'Spanish', ru: 'Испанский', he: 'ספרדית', fr: 'Espagnol' }, text: '¡Qué éxito!',
    options: [{ en: 'success', ru: 'успех', he: 'הצלחה', fr: 'le succès' }, { en: 'an exit', ru: 'выход', he: 'יציאה', fr: 'une sortie' }, { en: 'excitement', ru: 'волнение', he: 'התרגשות', fr: 'l’excitation' }],
    why: { en: 'The exit is “la salida”.', ru: 'Выход (по-английски exit) это «la salida».', he: 'יציאה (באנגלית exit) היא \u2066“la salida”\u2069.', fr: 'La sortie (« exit ») se dit « la salida ».' } },
  { id: 'blesse', tongue: { en: 'French', ru: 'Французский', he: 'צרפתית', fr: 'Français' }, text: 'Il est blessé.',
    options: [{ en: 'He is wounded', ru: 'Он ранен', he: 'הוא פצוע', fr: 'Il a une blessure' }, { en: 'He is blessed', ru: 'Он благословлён', he: 'הוא מבורך', fr: 'Il est béni' }, { en: 'He is asleep', ru: 'Он спит', he: 'הוא ישן', fr: 'Il dort' }],
    why: { en: 'Blessed is “béni”.', ru: 'Благословлённый (по-английски blessed) это «béni».', he: 'מבורך (באנגלית blessed) הוא \u2066“béni”\u2069.', fr: 'Le piège est pour les anglophones : leur « blessed » veut dire « béni ».' } },
  { id: 'bekommen', tongue: { en: 'German', ru: 'Немецкий', he: 'גרמנית', fr: 'Allemand' }, text: 'Ich bekomme ein Steak.',
    options: [{ en: 'I’m getting a steak', ru: 'Мне стейк', he: 'אני מקבל סטייק', fr: 'Je prends un steak' }, { en: 'I’m becoming a steak', ru: 'Я превращаюсь в стейк', he: 'אני נהפך לסטייק', fr: 'Je deviens un steak' }, { en: 'I’m making a steak', ru: 'Я готовлю стейк', he: 'אני מכין סטייק', fr: 'Je prépare un steak' }],
    why: { en: 'Bekommen is to get. To become is “werden”.', ru: 'Bekommen это «получать». Превращаться (по-английски become) это «werden».', he: 'הפועל Bekommen פירושו לקבל. להיהפך (באנגלית become) הוא \u2066“werden”\u2069.', fr: '« Bekommen » veut dire recevoir. Devenir (« become » en anglais) se dit « werden ».' } },
]
