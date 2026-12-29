import type { L } from '../core/i18n'

/** The right answer is the first one; the page shuffles them. */
export type Question = { id: string; options: [string, string, string]; why: L }
export type Gap = Question & { /** `___` is the gap. */ text: string }
export type Tongue = { id: string; name: L; rtl?: boolean; gaps: Gap[] }

const gap = (id: string, text: string, options: [string, string, string], en: string, ru: string): Gap => ({ id, text, options, why: { en, ru } })

/** From easy to tricky in every language. */
export const TONGUES: Tongue[] = [
  {
    id: 'en', name: { en: 'English', ru: 'Английский' }, gaps: [
      gap('en1', 'She ___ coffee every morning.', ['drinks', 'drink', 'drinking'], 'With he, she and it the verb gets an -s.', 'После he, she и it глагол получает окончание -s.'),
      gap('en2', 'There isn’t ___ milk left.', ['any', 'some', 'no'], '“Any” goes with “not”. “No” would be a second negative.', 'С отрицанием идёт any. No было бы вторым отрицанием.'),
      gap('en3', 'I have lived here ___ 2019.', ['since', 'for', 'from'], '“Since” is for the moment it began, “for” is for how long it has lasted.', 'Since говорит, когда всё началось, а for сколько это длится.'),
      gap('en4', 'If it rains, we ___ at home.', ['will stay', 'would stay', 'stayed'], 'A real possibility: present after “if”, future in the other half.', 'Это вполне возможно: после if настоящее время, во второй части будущее.'),
      gap('en5', 'I’m looking forward to ___ you.', ['seeing', 'see', 'saw'], 'Here “to” is a preposition, so the verb after it ends in -ing.', 'Здесь to это предлог, поэтому глагол после него с -ing.'),
      gap('en6', 'By the time we arrived, the film ___.', ['had started', 'has started', 'starts'], 'It happened before another moment in the past.', 'Это случилось раньше другого момента в прошлом.'),
      gap('en7', 'I wish I ___ more time.', ['had', 'have', 'will have'], 'After “I wish” the past form is used for what isn’t true now.', 'После I wish прошедшее время говорит о том, чего сейчас нет.'),
      gap('en8', 'Hardly ___ down when the phone rang.', ['had I sat', 'I had sat', 'I sat'], 'After “hardly” at the beginning the words change places, as in a question.', 'После hardly в начале предложения порядок слов как в вопросе.'),
    ],
  },
  {
    id: 'es', name: { en: 'Spanish', ru: 'Испанский' }, gaps: [
      gap('es1', 'Yo ___ de Colombia.', ['soy', 'estoy', 'tengo'], 'Where you are from is “ser”.', 'Откуда ты родом, говорят с глаголом ser.'),
      gap('es2', 'La sopa ___ fría.', ['está', 'es', 'hay'], 'A state that changes is “estar”. The soup was hot a minute ago.', 'Изменчивое состояние это estar. Минуту назад суп был горячим.'),
      gap('es3', 'Me ___ los gatos.', ['gustan', 'gusta', 'gusto'], 'The verb agrees with the cats: it is they who are pleasing.', 'Глагол согласуется с кошками: это они нравятся.'),
      gap('es4', 'Este regalo es ___ ti.', ['para', 'a', 'de'], '“Para” is for the one who receives it.', 'Para указывает на того, кому подарок.'),
      gap('es5', 'Cuando era niño, ___ al fútbol todos los días.', ['jugaba', 'jugué', 'juego'], 'A habit in the past is the imperfect.', 'Привычка в прошлом это imperfecto.'),
      gap('es6', 'Quiero que ___ conmigo.', ['vengas', 'vienes', 'venir'], 'Wanting somebody else to do something needs the subjunctive.', 'Когда хочешь, чтобы другой что-то сделал, нужен subjuntivo.'),
      gap('es7', '¿El libro? Ya ___ lo di a Ana.', ['se', 'le', 'la'], '“Le” turns into “se” before “lo”.', 'Перед lo местоимение le превращается в se.'),
      gap('es8', 'Si tuviera dinero, ___ por el mundo.', ['viajaría', 'viajaré', 'viajo'], 'An unreal condition: “tuviera” in one half, the conditional in the other.', 'Нереальное условие: в одной части tuviera, в другой условное наклонение.'),
    ],
  },
  {
    id: 'fr', name: { en: 'French', ru: 'Французский' }, gaps: [
      gap('fr1', '___ froid, ferme la fenêtre !', ['J’ai', 'Je suis', 'Je fais'], 'In French you “have” cold.', 'По-французски холод «имеют».'),
      gap('fr2', 'Nous allons ___ cinéma.', ['au', 'à le', 'en'], 'À and le melt into au.', 'À и le сливаются в au.'),
      gap('fr3', 'Je ne mange pas ___ viande.', ['de', 'de la', 'une'], 'After “not” the article shrinks to de.', 'После отрицания от артикля остаётся только de.'),
      gap('fr4', 'Elle ___ arrivée hier.', ['est', 'a', 'va'], 'Arriver makes its past with être.', 'Прошедшее время от arriver строится с être.'),
      gap('fr5', 'Du café ? Oui, j’___ veux bien.', ['en', 'y', 'ai'], 'En stands for “some of it”.', 'En заменяет «немного этого».'),
      gap('fr6', 'Il faut que tu ___ à l’heure.', ['sois', 'es', 'seras'], 'Il faut que asks for the subjunctive.', 'Il faut que требует subjonctif.'),
      gap('fr7', 'Les fleurs que j’ai ___ sont belles.', ['achetées', 'acheté', 'achetés'], 'What was bought stands before the verb, so the participle agrees with it: feminine, plural.', 'То, что куплено, стоит перед глаголом, поэтому причастие согласуется: женский род, множественное число.'),
      gap('fr8', 'Si j’avais su, j’___ attendu.', ['aurais', 'avais', 'aurai'], 'What would have happened: the past conditional.', 'То, что случилось бы: условное наклонение в прошлом.'),
    ],
  },
  {
    id: 'he', name: { en: 'Hebrew', ru: 'Иврит' }, rtl: true, gaps: [
      gap('he1', '___ גרה בתל אביב.', ['היא', 'הוא', 'הם'], 'גרה is the feminine form: she lives.', 'גרה это форма женского рода: она живёт.'),
      gap('he2', 'יש לי שתי ___.', ['אחיות', 'אחים', 'אחות'], 'שתי goes with feminine words in the plural: two sisters.', 'שתי идёт со словами женского рода во множественном числе: две сестры.'),
      gap('he3', 'אני רואה ___ הילד.', ['את', 'של', 'על'], 'את comes before something definite that is being seen, taken, loved.', 'את ставится перед определённым предметом, который видят, берут, любят.'),
      gap('he4', 'אתמול ___ לים.', ['הלכתי', 'אלך', 'ללכת'], 'אתמול is yesterday, so the verb is in the past.', 'אתמול это вчера, поэтому глагол в прошедшем времени.'),
      gap('he5', 'זה הספר ___ אתמול.', ['שקראתי', 'וקראתי', 'כשקראתי'], 'ש means “that”: the book that I read.', 'ש значит «который»: книга, которую я читал(а).'),
      gap('he6', 'קניתי ___ ספרים.', ['שלושה', 'שלוש', 'שלישי'], 'It’s the other way round from what you’d expect: with masculine words the number ends in ה.', 'Всё наоборот: со словами мужского рода числительное оканчивается на ה.'),
      gap('he7', 'היא ___ את הדלת.', ['פתחה', 'נפתחה', 'נפתח'], 'With את somebody does it. נפתחה means the door opened by itself.', 'С את кто-то это делает. נפתחה значит, что дверь открылась сама.'),
      gap('he8', 'אם ___ לנו זמן, היינו מטיילים יותר.', ['היה', 'יהיה', 'יש'], 'An unreal condition uses the past in both halves.', 'Нереальное условие: прошедшее время в обеих частях.'),
    ],
  },
  {
    id: 'ru', name: { en: 'Russian', ru: 'Русский' }, gaps: [
      gap('ru1', 'Я живу в ___.', ['Москве', 'Москва', 'Москву'], 'Where? The prepositional case. “В Москву” would be where to.', 'Где? Предложный падеж. «В Москву» отвечает на вопрос «куда».'),
      gap('ru2', 'У меня нет ___.', ['времени', 'время', 'временем'], 'After “нет” comes the genitive.', 'После «нет» идёт родительный падеж.'),
      gap('ru3', 'На столе пять ___.', ['книг', 'книги', 'книга'], 'From five on: the genitive plural. Two, three and four take “книги”.', 'Начиная с пяти нужен родительный множественного. Две, три и четыре «книги».'),
      gap('ru4', 'Завтра я ___ тебе письмо.', ['напишу', 'написал', 'писать'], '“Завтра” is tomorrow. The perfective verb has a future without “буду”.', 'Завтра это будущее. У совершенного вида оно без «буду».'),
      gap('ru5', 'Каждый день она ___ на работу пешком.', ['ходит', 'идёт', 'пошла'], 'There and back, again and again: “ходить”. “Идти” is one way, now.', 'Туда и обратно, раз за разом: «ходить». «Идти» это в одну сторону и сейчас.'),
      gap('ru6', 'Я жду ___ уже час.', ['тебя', 'тебе', 'тобой'], '“Ждать” whom: тебя.', 'Ждать кого? Тебя.'),
      gap('ru7', 'Мы уже ___ ужин, можно есть.', ['приготовили', 'готовили', 'готовим'], 'The result matters, so the verb is perfective.', 'Важен результат, поэтому вид совершенный.'),
      gap('ru8', 'Двадцать один ___ пришёл вовремя.', ['студент', 'студента', 'студентов'], 'After anything that ends in “один” the word stays singular, even after 21.', 'После всего, что кончается на «один», слово в единственном числе, даже после 21.'),
    ],
  },
]

/** `text` in its own language, the answers in the visitor's. */
export type Friend = { id: string; tongue: L; text: string; rtl?: boolean; options: [L, L, L]; why: L }
export const FRIENDS: Friend[] = [
  { id: 'embarazada', tongue: { en: 'Spanish', ru: 'Испанский' }, text: 'Estoy embarazada.',
    options: [{ en: 'I’m pregnant', ru: 'Я беременна' }, { en: 'I’m embarrassed', ru: 'Мне стыдно' }, { en: 'I’m tired', ru: 'Я устала' }],
    why: { en: 'Not “embarrassed”, which is where many stories begin. That would be “me da vergüenza”.', ru: 'Похоже на английское embarrassed, «смущена», и с этого началось немало историй. Стыдно это «me da vergüenza».' } },
  { id: 'librairie', tongue: { en: 'French', ru: 'Французский' }, text: 'une librairie',
    options: [{ en: 'a bookshop', ru: 'книжный магазин' }, { en: 'a library', ru: 'библиотека' }, { en: 'a bookshelf', ru: 'книжная полка' }],
    why: { en: 'A library is “une bibliothèque”.', ru: 'Библиотека это «une bibliothèque», а library есть только в английском.' } },
  { id: 'gift', tongue: { en: 'German', ru: 'Немецкий' }, text: 'das Gift',
    options: [{ en: 'poison', ru: 'яд' }, { en: 'a present', ru: 'подарок' }, { en: 'talent', ru: 'талант' }],
    why: { en: 'A present is “das Geschenk”. Better not to mix them up.', ru: 'Подарок это «das Geschenk». Лучше не путать.' } },
  { id: 'carpeta', tongue: { en: 'Spanish', ru: 'Испанский' }, text: 'la carpeta',
    options: [{ en: 'a folder', ru: 'папка' }, { en: 'a carpet', ru: 'ковёр' }, { en: 'a carpenter', ru: 'плотник' }],
    why: { en: 'A carpet is “la alfombra”.', ru: 'Ковёр (по-английски carpet) это «la alfombra».' } },
  { id: 'actuellement', tongue: { en: 'French', ru: 'Французский' }, text: 'Actuellement, je lis.',
    options: [{ en: 'at the moment', ru: 'сейчас' }, { en: 'actually', ru: 'на самом деле' }, { en: 'every day', ru: 'каждый день' }],
    why: { en: '“Actually” is “en fait”.', ru: 'Английское actually, «на самом деле», по-французски «en fait».' } },
  { id: 'constipado', tongue: { en: 'Spanish, in Spain', ru: 'Испанский, в Испании' }, text: 'Estoy constipado.',
    options: [{ en: 'I have a cold', ru: 'У меня простуда' }, { en: 'I’m constipated', ru: 'У меня запор' }, { en: 'I’m confused', ru: 'Я не понимаю' }],
    why: { en: 'A tissue will do. The other one is “estreñido”.', ru: 'Хватит носового платка. Другая беда, похожая на английское constipated, это «estreñido».' } },
  { id: 'mi', tongue: { en: 'Hebrew', ru: 'Иврит' }, text: 'מי זה?', rtl: true,
    options: [{ en: 'Who is it?', ru: 'Кто это?' }, { en: 'Is it me?', ru: 'Это я?' }, { en: 'Is it mine?', ru: 'Это моё?' }],
    why: { en: 'It sounds like “me” but means “who”. And הוא, which sounds like “who”, means “he”, while היא, like “he”, means “she”.', ru: '«Ми» значит «кто». Для англичан это путаница: ми (me) это «кто», ху (who) это «он», а хи (he) это «она».' } },
  { id: 'exito', tongue: { en: 'Spanish', ru: 'Испанский' }, text: '¡Qué éxito!',
    options: [{ en: 'success', ru: 'успех' }, { en: 'an exit', ru: 'выход' }, { en: 'excitement', ru: 'волнение' }],
    why: { en: 'The exit is “la salida”.', ru: 'Выход (по-английски exit) это «la salida».' } },
  { id: 'blesse', tongue: { en: 'French', ru: 'Французский' }, text: 'Il est blessé.',
    options: [{ en: 'He is wounded', ru: 'Он ранен' }, { en: 'He is blessed', ru: 'Он благословлён' }, { en: 'He is asleep', ru: 'Он спит' }],
    why: { en: 'Blessed is “béni”.', ru: 'Благословлённый (по-английски blessed) это «béni».' } },
  { id: 'bekommen', tongue: { en: 'German', ru: 'Немецкий' }, text: 'Ich bekomme ein Steak.',
    options: [{ en: 'I’m getting a steak', ru: 'Мне стейк' }, { en: 'I’m becoming a steak', ru: 'Я превращаюсь в стейк' }, { en: 'I’m making a steak', ru: 'Я готовлю стейк' }],
    why: { en: 'Bekommen is to get. To become is “werden”.', ru: 'Bekommen это «получать». Превращаться (по-английски become) это «werden».' } },
]
