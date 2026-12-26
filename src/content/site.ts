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
  /** Empty = visitors don't see the block. */
  'overview.about': { en: '', ru: '' },
  'overview.contacts': { en: 'Find me', ru: 'Где меня найти' },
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
  'books.lead': { en: 'Take one off the shelf.', ru: 'Возьми любую с полки.' },
  'photos.title': { en: 'Photos', ru: 'Фотографии' },
  'volunteering.title': { en: 'Volunteering and animals', ru: 'Волонтёрство и животные' },
  'volunteering.people': { en: 'With people', ru: 'С людьми' },
  'volunteering.animals': { en: 'With animals', ru: 'С животными' },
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
  'achievement.book.how': { en: 'Read a book from my shelf.', ru: 'Прочитать книгу с моей полки.' },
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
  'achievement.mate.how': { en: 'Find mate in one in three positions.', ru: 'Найти мат в один ход в трёх позициях.' },
  'achievement.garden': { en: 'Green fingers', ru: 'Садовник' },
  'achievement.garden.how': { en: 'Grow three plants in the breathing garden.', ru: 'Вырастить три растения в саду дыхания.' },
  'achievement.feed': { en: 'Trusted by a sparrow', ru: 'Свой для воробья' },
  'achievement.feed.how': { en: 'Feed the sparrow five times. It comes when nothing has moved for a while.', ru: 'Покормить воробья пять раз. Он прилетает, когда долго ничего не движется.' },
  'achievement.coffee': { en: 'Barista', ru: 'Бариста' },
  'achievement.coffee.how': { en: 'Get a hot drink out of the terminal under my skills. The help won’t tell you how.', ru: 'Добыть горячий напиток в терминале среди моих навыков. Справка не подскажет.' },
  'mate.title': { en: 'Mate in one', ru: 'Мат в один ход' },
  'mate.lead': { en: 'One move is enough. Find it.', ru: 'Хватит одного хода. Найди его.' },
  /** One position per line, see `readList` in games/chess.ts. */
  'mate.positions': { en: '', ru: '' },
  'garden.title': { en: 'Breathing garden', ru: 'Сад дыхания' },
  'garden.lead': { en: 'Breathe with the circle for about a minute, and a plant grows. The garden stays in this browser.', ru: 'Подыши вместе с кругом около минуты, и вырастет растение. Сад хранится в этом браузере.' },
  'globe.title': { en: 'On the map', ru: 'На карте' },
  'globe.lead': { en: 'The places from this page.', ru: 'Места с этой страницы.' },
  'defense.title': { en: 'Hold the board', ru: 'Удержи доску' },
  'defense.lead': { en: 'Tower defense by the rules of chess.', ru: 'Оборона башнями по шахматным правилам.' },
  'magnets.title': { en: 'Words on the fridge', ru: 'Слова на холодильнике' },
  'magnets.lead': { en: 'Put together a poem of your own.', ru: 'Сложи своё стихотворение.' },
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
export type Exercise = Entry & { kind: ExerciseKind; name: L; text: L; minutes: number }
/** A skill. */
export type Point = Entry & { name: L; text: L; url: string | null }
/**
 * Anything on the "About me" timeline: work, education, records, volunteering, other.
 * No year in `years` = listed under the timeline. `value` is the big number of a record.
 */
export type Story = Entry & { title: L; place: L; years: string; text: L; url: string | null; value?: L; group?: 'people' | 'animals' }
export type Book = Entry & { title: L; author: L; text: L; url: string | null }
/** `country`: added on the globe. Without a year such a photo is shown only there. */
export type Photo = Entry & { file: string; caption: L; date: string; country?: string }

/** Private tabs: these lists are never published as a whole. */
export type ProjectStatus = 'idea' | 'active' | 'paused' | 'done'
export type Project = { id: string; name: string; text: string; status: ProjectStatus; year: string; url: string | null; code: string | null }
