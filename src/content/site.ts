import type { L } from '../core/i18n'

/** Starting content. Everything here can be changed on the site in "me" mode. */

export type Visibility = 'public' | 'private'

/** `[brackets]` get the coloured box, `{name}` is the name. */
export const TEXTS = {
  name: { en: 'Andrei', ru: 'Андрей' },
  'overview.title': { en: 'Hi, I’m [{name}]', ru: 'Привет, я [{name}]' },
  'overview.lead': {
    en: 'Part home page, part game. Some of the shapes around here are loose. Poke them.',
    ru: 'Наполовину сайт, наполовину игра. Фигуры вокруг плохо приклеены. Попробуй ткнуть.',
  },
  'portrait.text': { en: 'literally me', ru: 'буквально я' },
  /** One per line. They come up over the photo when it is pressed. */
  'photo.tips': {
    en: [
      'The shapes around here come loose. Drag them, throw them, pile them up.',
      'Leave the mouse alone for half a minute and a sparrow may drop by.',
      'Any achievement gets you a discount on the second session.',
      'Every book on the pile opens.',
      'The terminal under Development knows more than its help admits.',
      'A pawn doesn’t have to become a queen.',
      'Never written a poem? The fridge will give you a beginning.',
    ].join('\n'),
    ru: [
      'Фигуры вокруг плохо приклеены. Их можно таскать, бросать и ставить друг на друга.',
      'Не трогай мышку полминуты, и может прилететь воробей.',
      'За любое достижение на вторую встречу будет скидка.',
      'Каждая книга в стопке открывается.',
      'Терминал под «Разработкой» умеет больше, чем признаётся.',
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
  'overview.contacts': { en: 'Find me', ru: 'Где меня найти' },
  'helped.people': { en: 'People helped', ru: 'Скольким помог' },
  'helped.hours': { en: 'Hours spent helping people', ru: 'Часов помощи людям' },
  /** Empty = visitors don't see the number. */
  'helped.people.number': { en: '', ru: '' },
  'helped.hours.number': { en: '', ru: '' },
  'overview.reviews': { en: 'What students say', ru: 'Что говорят ученики' },
  'calendar.title': { en: 'My week ahead', ru: 'Моя неделя' },
  'booking.title': { en: 'Book a free meeting', ru: 'Записаться на бесплатную встречу' },
  'skills.title.visitor': { en: 'I can [help you with]', ru: 'Чем я могу [помочь]' },
  'skills.title.me': { en: 'My [skills]', ru: 'Мои [навыки]' },
  'poems.title': { en: '[Poems]', ru: '[Стихи]' },
  'book.title': { en: 'My book', ru: 'Моя книга' },
  'book.text': { en: '', ru: '' },
  /** Where the file is; empty = visitors don't see the book. */
  'book.url': { en: '', ru: '' },
  'book.size': { en: '', ru: '' },
  'mindfulness.title': { en: '[Mindfulness] group', ru: 'Группа [осознанности]' },
  'practice.title': { en: 'Things to [try and read]', ru: 'Что [попробовать и почитать]' },
  'exercises.title': { en: 'Short exercises', ru: 'Короткие упражнения' },
  'exercises.lead': { en: 'Do them right here.', ru: 'Их можно сделать прямо здесь.' },
  'about.title': { en: 'More [about me]', ru: 'Ещё [обо мне]' },
  'about.undated': { en: 'And also', ru: 'А ещё' },
  'records.title': { en: 'Guinness records', ru: 'Рекорды Гиннесса' },
  'work.title': { en: 'Work', ru: 'Работа' },
  'other.title': { en: 'Other', ru: 'Другое' },
  'education.title': { en: 'Education', ru: 'Образование' },
  'books.title': { en: 'Books I recommend', ru: 'Книги, которые я советую' },
  'books.lead': { en: 'Take any from the pile.', ru: 'Бери любую из стопки.' },
  'photos.title': { en: 'Photos', ru: 'Фотографии' },
  'volunteering.title': { en: 'Volunteering and animals', ru: 'Волонтёрство и животные' },
  'volunteering.people': { en: 'With people', ru: 'С людьми' },
  'volunteering.animals': { en: 'With animals', ru: 'С животными' },
  'achievements.title': { en: '[Achievements]', ru: '[Достижения]' },
  'achievements.lead': { en: 'Yours, not mine. They are kept only in this browser.', ru: 'Твои, а не мои. Они хранятся только в этом браузере.' },
  'discount.offer': { en: 'The first session is free. Get any achievement, and the second one comes with a discount.', ru: 'Первая встреча бесплатная. Получи любое достижение, и на вторую будет скидка.' },
  'discount.won': { en: 'You have an achievement, so your second session comes with a discount. Tell me about it when we meet.', ru: 'У тебя есть достижение, поэтому на вторую встречу скидка. Скажи мне об этом, когда увидимся.' },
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
  'achievement.shapes': { en: 'Nothing left standing', ru: 'Всё сдвинуто' },
  'achievement.shapes.how': { en: 'Poke all eight loose shapes in the background.', ru: 'Ткнуть все восемь фигур на фоне.' },
  'achievement.stack': { en: 'Balancing act', ru: 'Равновесие' },
  'achievement.stack.how': { en: 'The same shapes can be dragged and thrown. Pile up three.', ru: 'Те же фигуры можно таскать и бросать. Поставь три друг на друга.' },
  'achievement.rally': { en: 'Ten in a row', ru: 'Десять подряд' },
  'achievement.rally.how': { en: 'Hit the shuttlecock ten times in one rally with me.', ru: 'Отбить волан десять раз за один розыгрыш со мной.' },
  'achievement.globe': { en: 'Around the world', ru: 'Вокруг света' },
  'achievement.globe.how': { en: 'Open every country on the globe.', ru: 'Открыть все страны на глобусе.' },
  'achievement.defense': { en: 'Fortress', ru: 'Крепость' },
  'achievement.defense.how': { en: 'Hold the chess board through all six waves.', ru: 'Удержать шахматную доску все шесть волн.' },
  'achievement.poem': { en: 'Fridge poet', ru: 'Поэт у холодильника' },
  'achievement.poem.how': { en: 'Put together a poem of five words or more and save it.', ru: 'Сложить стихотворение хотя бы из пяти слов и сохранить его.' },
  'achievement.mate': { en: 'Checkmate', ru: 'Шах и мат' },
  'achievement.mate.how': { en: 'Solve three mates in two or three moves.', ru: 'Решить три задачи на мат в два или три хода.' },
  'achievement.math': { en: 'Quick with numbers', ru: 'С числами на ты' },
  'achievement.math.how': { en: 'Make 24 out of five different sets of numbers.', ru: 'Собрать 24 из пяти разных наборов чисел.' },
  'achievement.garden': { en: 'Green fingers', ru: 'Садовник' },
  'achievement.garden.how': { en: 'Grow three plants in the breathing garden.', ru: 'Вырастить три растения в саду дыхания.' },
  'achievement.feed': { en: 'Trusted by a sparrow', ru: 'Свой для воробья' },
  'achievement.feed.how': { en: 'Feed the sparrow five times. It comes when nothing has moved for a while.', ru: 'Покормить воробья пять раз. Он прилетает, когда долго ничего не движется.' },
  'achievement.coffee': { en: 'Barista', ru: 'Бариста' },
  'achievement.coffee.how': { en: 'Get a hot drink out of the terminal under my skills. The help won’t tell you how.', ru: 'Добыть горячий напиток в терминале среди моих навыков. Справка не подскажет.' },
  'mate.title': { en: 'Mate in two and three', ru: 'Мат в два и в три хода' },
  'mate.lead': { en: 'I answer as stubbornly as I can. And a pawn doesn’t have to become a queen.', ru: 'Я защищаюсь до последнего. И пешке не обязательно становиться ферзём.' },
  /** One position per line, see `readList` in games/chess.ts. */
  'mate.positions': { en: '', ru: '' },
  'four.title': { en: 'Make 24', ru: 'Собери 24' },
  'four.lead': { en: 'Four numbers, each used once. Press a number, a sign, then another number.', ru: 'Четыре числа, каждое по одному разу. Нажми число, знак и ещё одно число.' },
  'nim.title': { en: 'The last stone', ru: 'Последний камень' },
  'nim.lead': { en: 'Take any number of stones from one row. Whoever takes the very last one wins.', ru: 'Бери сколько хочешь камней, но из одного ряда. Кто взял самый последний, тот выиграл.' },
  'garden.title': { en: 'Breathing garden', ru: 'Сад дыхания' },
  'garden.lead': { en: 'Breathe with the circle for about a minute, and a plant grows. The garden stays in this browser.', ru: 'Подыши вместе с кругом около минуты, и вырастет растение. Сад хранится в этом браузере.' },
  'globe.title': { en: 'On the map', ru: 'На карте' },
  'globe.lead': { en: 'The places from this page.', ru: 'Места с этой страницы.' },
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
export type Review = { id: string; text: L; author: string; about: L; visible: Visibility }

export type Poem = { id: string; title: string; text: string; date: string; visible: Visibility }

/**
 * Items of the content tabs. `draft` = written as a suggestion; hidden from visitors
 * (and kept out of the published files) until Andrei approves or edits it.
 */
export type Entry = { id: string; visible: Visibility; draft?: boolean }
export type Meeting = Entry & { name: L; text: L; when: L; place: L; url: string | null }
export type ExerciseKind = 'breath' | 'senses' | 'timer' | 'knight' | 'steps'
/** The tags of the "Exercises & books" tab. */
export type Group = 'chess' | 'math' | 'mind' | 'body' | 'books'
/** Without a `group` it is shown where its kind belongs. */
export type Exercise = Entry & { kind: ExerciseKind; name: L; text: L; minutes: number; group?: Group }
/** A skill. */
export type Point = Entry & { name: L; text: L; url: string | null }
/**
 * Anything on the "About me" timeline: work, education, records, volunteering, other.
 * No year in `years` = listed under the timeline. `value` is the big number of a record.
 */
export type Story = Entry & { title: L; place: L; years: string; text: L; url: string | null; value?: L; group?: 'people' | 'animals' }
/** `tags`: see modules/books/tags.ts. */
export type Book = Entry & { title: L; author: L; text: L; url: string | null; tags?: string[] }
/** `country`: added on the globe. Without a year such a photo is shown only there. */
export type Photo = Entry & { file: string; caption: L; date: string; country?: string }

/** Private tabs: these lists are never published as a whole. */
export type ProjectStatus = 'idea' | 'active' | 'paused' | 'done'
export type Project = { id: string; name: string; text: string; status: ProjectStatus; year: string; url: string | null; code: string | null }
