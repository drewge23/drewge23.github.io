import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useProgress } from '../../core/progress'
import { Pencil } from '../../ui/bits'
import { useEditor } from '../../ui/Editor'
import { parseDate, showDate, toIcs, upcoming, type Birthday } from './data'

export function Birthdays() {
  const { t, lang } = useI18n()
  const { say } = useProgress()
  const { birthdays, update } = useContent()
  const edit = useEditor()
  const today = new Date()
  const list = birthdays.map((b) => ({ b, next: upcoming(b, today) })).sort((x, y) => x.next.days - y.next.days)
  const day = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' })
  const inDays = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })

  const open = (b?: Birthday) =>
    edit({
      title: b ? { en: b.name, ru: b.name } : { en: 'Add a birthday', ru: 'Добавить день рождения' },
      values: { name: b?.name ?? '', date: b ? showDate(b) : '', note: b?.note ?? '' },
      fields: () => [
        { key: 'name', label: { en: 'Name', ru: 'Имя' } },
        { key: 'date', label: { en: 'Date', ru: 'Дата' }, hint: { en: 'Day.month, or day.month.year: 14.03 or 14.03.1990', ru: 'День.месяц или день.месяц.год: 14.03 или 14.03.1990' } },
        { key: 'note', type: 'area', label: { en: 'Note', ru: 'Заметка' }, hint: { en: 'Gift ideas, for example.', ru: 'Например, идеи подарков.' } },
      ],
      check: (v) =>
        !v.name.trim() ? { en: 'Whose birthday is it?', ru: 'Чей это день рождения?' }
        : !parseDate(v.date) ? { en: 'That date doesn’t work. Try 14.03 or 14.03.1990.', ru: 'Такая дата не подходит. Попробуй 14.03 или 14.03.1990.' }
        : null,
      onSave: (v) => {
        const next: Birthday = { id: b?.id ?? crypto.randomUUID(), name: v.name.trim(), note: v.note.trim(), ...parseDate(v.date)! }
        update(({ birthdays: all }) => ({ birthdays: b ? all.map((x) => (x.id === b.id ? next : x)) : [...all, next] }))
      },
      remove: b && {
        label: { en: 'delete', ru: 'удалить' },
        run: () => {
          let before: Birthday[] = []
          update(({ birthdays: all }) => { before = all; return { birthdays: all.filter((x) => x.id !== b.id) } })
          say({ en: `Deleted “${b.name}”`, ru: `Удалено: «${b.name}»` }, () => update(() => ({ birthdays: before })))
        },
      },
    })

  const download = () => {
    const file = new Blob([toIcs(birthdays, (b) => t({ en: `Birthday: ${b.name}`, ru: `День рождения: ${b.name}` }))], { type: 'text/calendar' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = 'birthdays.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  return (
    <>
      <h1 className="title"><span className="boxed" style={{ background: 'var(--mint)' }}>{t({ en: 'Birthdays', ru: 'Дни рождения' })}</span></h1>
      <div className="toolbar">
        <button className="btn save" onClick={() => open()}>{t({ en: 'Add a birthday +', ru: 'Добавить +' })}</button>
        {list.length > 0 && <button className="btn" onClick={download}>{t({ en: 'Export for Google Calendar', ru: 'Выгрузить для Google Календаря' })}</button>}
      </div>
      {list.length ? (
        <ul className="box birthdays">
          {list.map(({ b, next }) => (
            <li key={b.id} className={next.days === 0 ? 'now' : ''}>
              <strong>{day.format(next.date)}</strong>
              <div>
                <h3>{b.name}</h3>
                {b.note && <p className="hint">{b.note}</p>}
              </div>
              <span>{[inDays.format(next.days, 'day'), next.turns && t({ en: `turns ${next.turns}`, ru: `исполнится ${next.turns}` })].filter(Boolean).join(' · ')}</span>
              <Pencil label={b.name} onClick={() => open(b)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="note">{t({ en: 'Nobody here yet.', ru: 'Пока никого нет.' })}</p>
      )}
      <p className="hint">
        {t({
          en: 'Only you see this. The list is saved on this computer in private/private.json and is never published. To get reminders on your phone, export it, then open Google Calendar on a computer: Settings, Import & export.',
          ru: 'Это видно только тебе. Список хранится на этом компьютере в private/private.json и не публикуется. Чтобы получать напоминания на телефон, выгрузи файл и открой Google Календарь на компьютере: Настройки, Импорт и экспорт.',
        })}
      </p>
    </>
  )
}
