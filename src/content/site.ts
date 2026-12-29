import type { L } from '../core/i18n'

/** Starting content. Everything here can be changed on the site in "me" mode. */

export type Visibility = 'public' | 'private'

/** `[brackets]` get the coloured box, `{name}` is the name. */
export const TEXTS = {
  name: { en: 'Andrei', ru: 'Андрей' },
  'overview.title': { en: 'Hi, I’m [{name}]', ru: 'Привет, я [{name}]', he: 'היי, אני [{name}]', fr: 'Salut, moi c’est [{name}]' },
  'overview.lead': {
    en: 'Part home page, part game. Some of the shapes around here are loose. Poke them.',
    ru: 'Наполовину сайт, наполовину игра. Фигуры вокруг плохо приклеены. Попробуй ткнуть.',
  },
  'portrait.text': { en: 'literally me', ru: 'буквально я', he: 'ממש אני', fr: 'littéralement moi' },
  /** One per line. They come up over the photo when it is pressed. */
  'photo.tips': {
    en: [
      'The shapes around here come loose. Drag them, throw them, pile them up.',
      'Leave the mouse alone for half a minute and a sparrow may drop by.',
      'Every book on the pile opens.',
      'The terminal among my skills knows more than its help admits.',
      'A pawn doesn’t have to become a queen.',
      'Never written a poem? The fridge will give you a beginning.',
    ].join('\n'),
    ru: [
      'Фигуры вокруг плохо приклеены. Их можно таскать, бросать и ставить друг на друга.',
      'Не трогай мышку полминуты, и может прилететь воробей.',
      'Каждая книга в стопке открывается.',
      'Терминал среди моих навыков умеет больше, чем признаётся.',
      'Пешке не обязательно становиться ферзём.',
      'Никогда не писал стихов? Холодильник даст начало.',
    ].join('\n'),
  },
  'photo.facts': {
    en: [
      'A day on Venus is longer than its year.',
      'The iron in your blood was made inside stars.',
      'Sunlight is about eight minutes old when it reaches you.',
      'There are more possible chess games than atoms in the observable universe.',
      'Saturn is less dense than water.',
      'A teaspoon of a neutron star would weigh about a billion tons.',
      'Footprints on the Moon can last for millions of years.',
      'Jupiter’s Great Red Spot is a storm wider than the Earth.',
      'Everything we can see is only about five percent of the universe.',
    ].join('\n'),
    ru: [
      'День на Венере длиннее, чем её год.',
      'Железо в твоей крови появилось внутри звёзд.',
      'Солнечный свет летит до тебя около восьми минут.',
      'Возможных шахматных партий больше, чем атомов в наблюдаемой Вселенной.',
      'Сатурн менее плотный, чем вода.',
      'Чайная ложка нейтронной звезды весила бы около миллиарда тонн.',
      'Следы на Луне могут сохраняться миллионы лет.',
      'Большое красное пятно на Юпитере это буря шире Земли.',
      'Всё, что мы можем увидеть, это лишь около пяти процентов Вселенной.',
    ].join('\n'),
  },
  /** Empty = visitors don't see the block. */
  'overview.about': { en: '', ru: '' },
  'overview.contacts': { en: 'Find me', ru: 'Где меня найти', he: 'איפה למצוא אותי', fr: 'Où me trouver' },
  'helped.people': { en: 'People helped', ru: 'Скольким помог', he: 'אנשים שקיבלו עזרה', fr: 'Personnes aidées' },
  'helped.hours': { en: 'Hours spent helping people', ru: 'Часов помощи людям', he: 'שעות של עזרה לאנשים', fr: 'Heures passées à aider' },
  /** Empty = visitors don't see the number. */
  'helped.people.number': { en: '', ru: '' },
  'helped.hours.number': { en: '', ru: '' },
  'overview.reviews': { en: 'What students say', ru: 'Что говорят ученики' },
  'calendar.title': { en: 'My week ahead', ru: 'Моя неделя', he: 'השבוע שלי', fr: 'Ma semaine' },
  'booking.title': { en: 'Book a free meeting', ru: 'Записаться на бесплатную встречу', he: 'לקבוע פגישה בחינם', fr: 'Réserver un rendez-vous gratuit' },
  'skills.title.visitor': { en: 'I can [help you with]', ru: 'Чем я могу [помочь]', he: 'במה אשמח [לעזור לכם]', fr: 'Ce que je peux [faire pour toi]' },
  'skills.title.me': { en: 'My [skills]', ru: 'Мои [навыки]', he: '[הכישורים] שלי', fr: 'Mes [compétences]' },
  'poems.title': { en: '[Poetry]', ru: '[Поэзия]' },
  'book.title': { en: 'My book', ru: 'Моя книга' },
  'book.text': { en: '', ru: '' },
  /** Where the file is; empty = visitors don't see the book. */
  'book.url': { en: '', ru: '' },
  'book.size': { en: '', ru: '' },
  'mindfulness.title': { en: '[Mindfulness] & well-being', ru: '[Осознанность] и благополучие' },
  'quiz.title': { en: 'Two questionnaires', ru: 'Два опросника' },
  'quiz.lead': { en: 'Answers and results are kept only in this browser. Nobody else sees them, not even me.', ru: 'Ответы и результаты хранятся только в этом браузере. Их никто не видит, даже я.' },
  'happy.title': { en: 'How happy are you?', ru: 'Сколько в тебе счастья?' },
  'happy.about': { en: 'Based on the Oxford Happiness Questionnaire by Peter Hills and Michael Argyle (2002). The statements are retold in other words, so compare the score with your own earlier ones.', ru: 'По Оксфордскому опроснику счастья Питера Хиллса и Майкла Аргайла (2002). Утверждения пересказаны другими словами, поэтому сравнивай балл со своими прошлыми.' },
  /** One per line, in the order of the original: `REVERSED` in modules/quiz/quiz.ts goes by the line number. */
  'happy.items': {
    en: [
      'I’m not all that happy with who I am.',
      'Other people fascinate me.',
      'Life gives me a lot in return.',
      'I feel warmly about nearly everybody.',
      'I seldom feel refreshed in the morning.',
      'I don’t expect much good from the future.',
      'I can see the funny side of most things.',
      'Whatever I do, I’m in it wholeheartedly.',
      'It’s good to be alive.',
      'The world doesn’t seem a good place to me.',
      'I often laugh.',
      'Everything in my life suits me well.',
      'I don’t find myself good-looking.',
      'What I’ve done falls short of what I’d like to do.',
      'I’m a very happy person.',
      'Some things strike me as beautiful.',
      'People always cheer up when I’m around.',
      'There’s time for everything I want to do.',
      'My life doesn’t feel much in my own hands.',
      'I could handle any challenge.',
      'My mind feels sharp and awake.',
      'Moments of delight come to me often.',
      'Decisions come hard to me.',
      'I can’t say my life has a clear meaning or purpose.',
      'I’m full of energy.',
      'Things tend to go better when I take part.',
      'Being with people isn’t much fun for me.',
      'My health doesn’t feel very good.',
      'When I look back, there aren’t many happy memories.',
    ].join('\n'),
    ru: [
      'Мне не очень нравится, какой я человек.',
      'Мне очень интересны другие люди.',
      'Жизнь многое мне даёт.',
      'Почти ко всем людям я отношусь с теплом.',
      'Я редко высыпаюсь.',
      'От будущего я не жду ничего особенно хорошего.',
      'Почти во всём я нахожу что-то забавное.',
      'Что бы я ни делал, я в этом целиком.',
      'Жить хорошо.',
      'Мир не кажется мне хорошим местом.',
      'Я часто смеюсь.',
      'В моей жизни меня всё устраивает.',
      'Я не считаю свою внешность привлекательной.',
      'Сделано меньше, чем мне хотелось бы.',
      'Счастья в моей жизни очень много.',
      'В некоторых вещах я вижу красоту.',
      'Рядом со мной людям всегда веселее.',
      'Мне хватает времени на всё, что хочется.',
      'Мне кажется, что моя жизнь не очень-то зависит от меня.',
      'Мне по силам любое дело.',
      'Голова у меня ясная.',
      'Меня часто переполняет радость.',
      'Решения даются мне нелегко.',
      'Не могу сказать, что вижу в своей жизни особый смысл и цель.',
      'Во мне много энергии.',
      'Обычно от моего участия дела идут лучше.',
      'С другими людьми мне не бывает весело.',
      'Здоровье у меня, по ощущениям, не очень.',
      'Когда я вспоминаю прошлое, счастливого там не так много.',
    ].join('\n'),
  },
  'fit.title': { en: 'What would make you happier?', ru: 'Что сделает тебя счастливее?' },
  'fit.about': { en: 'Finds the things to do that suit you. Based on the test from “The How of Happiness” by Sonja Lyubomirsky, retold in other words.', ru: 'Находит занятия, которые тебе подходят. По тесту из книги Сони Любомирски «Психология счастья», пересказан другими словами.' },
  /** One per line: name, colon, a few words about it. */
  'fit.items': {
    en: [
      'Express gratitude: think over or write down what’s good in your life, and tell people what you thank them for.',
      'Cultivate optimism: describe on paper the future you’d like most, and look for the good side of what happens.',
      'Stop overthinking and comparing: catch yourself chewing over a worry or measuring yourself against others, and switch to something else.',
      'Do acts of kindness: help friends or strangers, openly or in secret, on the spur of the moment or by plan.',
      'Look after your relationships: choose someone close and give them more time, attention and warmth.',
      'Find ways to cope: learn what gets you through stress, loss or a hard time.',
      'Learn to forgive: let go of an old grudge, for example in a letter you don’t have to send.',
      'Find more flow: do more of what absorbs you so much that you forget the time.',
      'Savour life’s joys: slow down for small pleasures, and come back to them later in thoughts, words or pictures.',
      'Commit to your goals: take one to three goals that matter to you and work on them regularly.',
      'Practise religion or spirituality: pray, meditate, read about what’s sacred to you, or join others who do.',
      'Take care of your body: move, sleep enough, meditate, laugh.',
    ].join('\n'),
    ru: [
      'Благодарить: вспоминать или записывать, что в жизни хорошо, и говорить людям спасибо.',
      'Растить в себе оптимизм: описывать на бумаге самое желанное будущее и искать хорошее в том, что происходит.',
      'Не пережёвывать и не сравнивать: замечать, что мысли ходят по кругу или меряются с чужой жизнью, и переключаться.',
      'Делать добрые дела: помогать друзьям или незнакомцам, открыто или тайком, по порыву или по плану.',
      'Беречь отношения: выбрать близкого человека и давать ему больше времени, внимания и тепла.',
      'Находить способы справляться: узнать, что помогает тебе пережить стресс, потерю или трудное время.',
      'Учиться прощать: отпустить старую обиду, например в письме, которое не обязательно отправлять.',
      'Чаще бывать в потоке: больше заниматься тем, за чем забываешь о времени.',
      'Смаковать радости: замедляться ради маленьких удовольствий и потом возвращаться к ним в мыслях, словах или картинках.',
      'Держаться своих целей: взять одну, две или три важные для тебя цели и регулярно ими заниматься.',
      'Религия или духовная практика: молиться, медитировать, читать о том, что для тебя свято, или делать это вместе с другими.',
      'Заботиться о теле: двигаться, высыпаться, медитировать, смеяться.',
    ].join('\n'),
  },
  'methods.title': { en: 'Methods that helped me', ru: 'Методики, которые мне помогли' },
  'methods.lead': { en: 'Collected throughout life. Press one to read about it.', ru: 'Собраны за всю жизнь. Нажми на любую, чтобы прочитать.' },
  'practice.title': { en: 'Things to [try and read]', ru: 'Что [попробовать и почитать]' },
  'exercises.title': { en: 'Short exercises', ru: 'Короткие упражнения' },
  'exercises.lead': { en: 'Do them right here.', ru: 'Их можно сделать прямо здесь.' },
  'about.title': { en: 'More [about me]', ru: 'Ещё [обо мне]' },
  'records.title': { en: 'Guinness records', ru: 'Рекорды Гиннесса' },
  'work.title': { en: 'Work', ru: 'Работа' },
  'other.title': { en: 'Other', ru: 'Другое' },
  'education.title': { en: 'Education', ru: 'Образование' },
  'books.title': { en: 'Books I recommend', ru: 'Книги, которые я советую' },
  'books.lead': { en: 'Take any from the pile.', ru: 'Бери любую из стопки.' },
  'photos.title': { en: 'Photos', ru: 'Фотографии' },
  'volunteering.title': { en: 'Volunteering and animals', ru: 'Волонтёрство и животные' },
  'lost.title': { en: 'This page is [lost]', ru: 'Страница [потерялась]' },
  'lost.text': { en: 'It doesn’t exist, or it’s private.', ru: 'Её нет, или она личная.' },
  'achievements.title': { en: '[Achievements]', ru: '[Достижения]' },
  'achievements.lead': { en: 'Yours, not mine. They are kept only in this browser.', ru: 'Твои, а не мои. Они хранятся только в этом браузере.' },
  'achievement.first': { en: 'First exercise', ru: 'Первое упражнение' },
  'achievement.first.how': { en: 'Finish any exercise.', ru: 'Сделать любое упражнение до конца.' },
  'achievement.three': { en: 'Warmed up', ru: 'Разминка' },
  'achievement.three.how': { en: 'Finish three different exercises.', ru: 'Сделать три разных упражнения.' },
  'achievement.session': { en: 'First session', ru: 'Первая встреча' },
  'achievement.session.how': { en: 'Have a session with me.', ru: 'Провести со мной одну встречу.' },
  'achievement.subscribe': { en: 'Subscribed', ru: 'Подписка' },
  'achievement.subscribe.how': { en: 'Follow me where you like to read.', ru: 'Подписаться на меня там, где удобно.' },
  'achievement.group': { en: 'Part of the circle', ru: 'Свой в кругу' },
  'achievement.group.how': { en: 'Join the mindfulness group.', ru: 'Присоединиться к группе осознанности.' },
  'achievement.book': { en: 'Bookworm', ru: 'Книжный червь' },
  'achievement.book.how': { en: 'Read a book from my pile.', ru: 'Прочитать книгу из моей стопки.' },
  'achievement.shapes': { en: 'Nothing left standing', ru: 'Всё сдвинуто', he: 'שום דבר לא נשאר במקום', fr: 'Plus rien ne tient' },
  'achievement.shapes.how': { en: 'Poke all eight loose shapes in the background.', ru: 'Ткнуть все восемь фигур на фоне.' },
  'achievement.stack': { en: 'Balancing act', ru: 'Равновесие', he: 'שיווי משקל', fr: 'En équilibre' },
  'achievement.stack.how': { en: 'The same shapes can be dragged and thrown. Pile up three.', ru: 'Те же фигуры можно таскать и бросать. Поставь три друг на друга.' },
  'achievement.rally': { en: 'Ten in a row', ru: 'Десять подряд', he: 'עשר ברצף', fr: 'Dix d’affilée' },
  'achievement.rally.how': { en: 'Hit the shuttlecock ten times in one rally with me.', ru: 'Отбить волан десять раз за один розыгрыш со мной.' },
  'achievement.globe': { en: 'Around the world', ru: 'Вокруг света' },
  'achievement.globe.how': { en: 'Open every country on the globe.', ru: 'Открыть все страны на глобусе.' },
  'achievement.defense': { en: 'Fortress', ru: 'Крепость' },
  'achievement.defense.how': { en: 'Hold the chess board through all twelve waves.', ru: 'Удержать шахматную доску все двенадцать волн.' },
  'achievement.poem': { en: 'Fridge poet', ru: 'Поэт у холодильника' },
  'achievement.poem.how': { en: 'Put together a poem of five words or more and save it.', ru: 'Сложить стихотворение хотя бы из пяти слов и сохранить его.' },
  'achievement.mate': { en: 'Checkmate', ru: 'Шах и мат' },
  'achievement.mate.how': { en: 'Solve three mates in two or three moves.', ru: 'Решить три задачи на мат в два или три хода.' },
  'achievement.math': { en: 'X found', ru: 'Икс найден' },
  'achievement.math.how': { en: 'Find x in ten algebra problems.', ru: 'Найти икс в десяти задачах по алгебре.' },
  'achievement.languages': { en: 'Polyglot', ru: 'Полиглот' },
  'achievement.languages.how': { en: 'Get twenty language questions right.', ru: 'Верно ответить на двадцать вопросов о языках.' },
  'achievement.code': { en: 'Works on my machine', ru: 'У меня всё работает' },
  'achievement.code.how': { en: 'Solve ten code exercises.', ru: 'Решить десять упражнений с кодом.' },
  'achievement.feed': { en: 'Trusted by a sparrow', ru: 'Свой для воробья', he: 'הדרור סומך עליכם', fr: 'La confiance du moineau' },
  'achievement.feed.how': { en: 'Feed the sparrow five times. It comes when nothing has moved for a while.', ru: 'Покормить воробья пять раз. Он прилетает, когда долго ничего не движется.' },
  'achievement.coffee': { en: 'Barista', ru: 'Бариста', he: 'בריסטה', fr: 'Barista' },
  'achievement.coffee.how': { en: 'Get a hot drink out of the terminal under my skills. The help won’t tell you how.', ru: 'Добыть горячий напиток в терминале среди моих навыков. Справка не подскажет.' },
  'mate.title': { en: 'Mate in two and three', ru: 'Мат в два и в три хода' },
  'mate.lead': { en: 'I answer as stubbornly as I can. And a pawn doesn’t have to become a queen.', ru: 'Я защищаюсь до последнего. И пешке не обязательно становиться ферзём.' },
  /** One position per line, see `readList` in games/chess.ts. */
  'mate.positions': { en: '', ru: '' },
  'algebra.title': { en: 'Find x', ru: 'Найди икс' },
  'algebra.lead': { en: 'From a warm-up to olympiads. On the way: Egypt, China, India and a few exams.', ru: 'От разминки до олимпиад. По дороге Египет, Китай, Индия и несколько экзаменов.' },
  'gaps.title': { en: 'Fill the gap', ru: 'Вставь слово' },
  'gaps.lead': { en: 'Five languages, from easy to tricky.', ru: 'Пять языков, от простого к хитрому.' },
  'friends.title': { en: 'False friends', ru: 'Ложные друзья' },
  'friends.lead': { en: 'These words only look familiar.', ru: 'Эти слова только кажутся знакомыми.' },
  'output.title': { en: 'What will it print?', ru: 'Что выведет код?' },
  'output.lead': { en: 'Be the computer for a minute.', ru: 'Побудь компьютером.' },
  'functions.title': { en: 'Write a function', ru: 'Напиши функцию' },
  'functions.lead': { en: 'In JavaScript, right here. Your code runs only in your own browser.', ru: 'На JavaScript, прямо здесь. Код выполняется только в твоём браузере.' },
  'globe.title': { en: 'On the map', ru: 'На карте' },
  'globe.lead': { en: 'Places from my life.', ru: 'Места из моей жизни.' },
  'defense.title': { en: 'Hold the board', ru: 'Удержи доску' },
  'defense.lead': { en: 'Tower defense by the rules of chess.', ru: 'Оборона башнями по шахматным правилам.' },
  'magnets.title': { en: 'Words on the fridge', ru: 'Слова на холодильнике' },
  'magnets.lead': { en: 'Put together a poem of your own. No rhymes needed.', ru: 'Сложи своё стихотворение. Рифма не нужна.' },
} satisfies Record<string, L>
export type TextId = keyof typeof TEXTS

export type Contact = { id: string; label: string; color: string; url: string | null; visible: Visibility }

/** No url yet = only shown in "me" mode, as a gap to fill. */
export const CONTACTS: Contact[] = [
  { id: 'telegram', label: 'Telegram', color: 'var(--blue)', url: 'https://t.me/ptiza_vorobei', visible: 'public' },
  { id: 'instagram', label: 'Instagram', color: 'var(--pink)', url: null, visible: 'public' },
  { id: 'linkedin', label: 'LinkedIn', color: 'var(--mint)', url: 'https://www.linkedin.com/in/drewge/', visible: 'public' },
  { id: 'chess', label: 'Chess.com', color: 'var(--yellow)', url: null, visible: 'public' },
  { id: 'github', label: 'GitHub', color: 'var(--purple)', url: 'https://github.com/drewge23', visible: 'public' },
  { id: 'email', label: 'Email', color: 'var(--orange)', url: null, visible: 'public' },
]

/** Real student reviews only, with their permission. */
export type Review = { id: string; text: L; /** A plain string in older ones. */ author: string | L; about: L; visible: Visibility }

export type Poem = { id: string; title: string; text: string; date: string; visible: Visibility }

/**
 * Items of the content tabs. `draft` = written as a suggestion; hidden from visitors
 * (and kept out of the published files) until Andrei approves or edits it.
 */
export type Entry = { id: string; visible: Visibility; draft?: boolean }
export type Meeting = Entry & { name: L; text: L; when: L; place: L; url: string | null }
export type ExerciseKind = 'timer' | 'steps'
/** The tags of the "Exercises & books" tab. */
export type Group = 'chess' | 'math' | 'languages' | 'code' | 'books'
export type Exercise = Entry & { kind: ExerciseKind; name: L; text: L; minutes: number; group?: Group }
/** A skill. */
export type Point = Entry & { name: L; text: L; url: string | null }
/**
 * Something from Andrei's life: work, education, records, volunteering, other.
 * It is shown on the globe under every country whose flag is in its title or place.
 */
export type Story = Entry & { title: L; place: L; years: string; text: L; url: string | null; value?: L; group?: 'people' | 'animals' }
/** `tags`: see modules/books/tags.ts. `year`: when it first came out; words, because some are “c. 1220”. */
export type Book = Entry & { title: L; author: L; year?: L; text: L; url: string | null; tags?: string[] }
/** `country`: added on the globe. Without a year such a photo is shown only there, not among the photos below. */
export type Photo = Entry & { file: string; caption: L; date: string; country?: string }

/** Private lists: these are never published as a whole. */
/** Something that helped Andrei. `tags`: see modules/methods/tags.ts. `book` and `author` may be empty. */
export type Method = { id: string; name: L; tags: string[]; text: L; book: L; author: L; year?: L }
export type ProjectStatus = 'idea' | 'active' | 'paused' | 'done'
export type Project = { id: string; name: string; text: string; status: ProjectStatus; year: string; url: string | null; code: string | null }
