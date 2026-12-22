import { useEffect, useState } from 'react'
import type { CalendarSettings, Day, Week as WeekData } from '../../../tools/busy'
import { useContent } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { useSession } from '../../core/session'
import { Text } from '../../ui/bits'
import { useEditor } from '../../ui/Editor'
import { isOn } from '../birthdays/data'
import { toLink } from '../overview/link'

const HOUR = 3_600_000
const WEEKDAYS: L[] = [
  { en: 'Sun', ru: 'Вс' }, { en: 'Mon', ru: 'Пн' }, { en: 'Tue', ru: 'Вт' }, { en: 'Wed', ru: 'Ср' },
  { en: 'Thu', ru: 'Чт' }, { en: 'Fri', ru: 'Пт' }, { en: 'Sat', ru: 'Сб' },
]

const blankWeek = (): Day[] =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return { date: [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'), open: null, busy: [] }
  })

/** Free stretches left in a day, starting from now. */
export function freeSpans(day: Day, now: number): [number, number][] {
  if (!day.open) return []
  const [open, close] = day.open.map(Date.parse)
  const out: [number, number][] = []
  let at = Math.max(open, now)
  for (const [a, b] of day.busy.map((s) => s.map(Date.parse))) {
    if (a > at) out.push([at, Math.min(a, close)])
    at = Math.max(at, b)
  }
  if (at < close) out.push([at, close])
  return out
}

export function Week() {
  const { t, lang } = useI18n()
  const { role } = useSession()
  const { calendar, birthdays, update } = useContent()
  const edit = useEditor()
  const [week, setWeek] = useState<WeekData | null>(null)
  const owner = role === 'owner'

  useEffect(() => {
    let live = true
    fetch('/busy.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((w) => live && setWeek(w), () => {})
    return () => void (live = false)
  }, [calendar])

  const now = Date.now()
  // Old data would promise time that may be gone, so after a day it isn't shown.
  const fresh = week && now - Date.parse(week.generated) < 24 * HOUR ? week : null
  if (!owner && (!calendar || (!fresh && !calendar.booking))) return null

  const settings = () =>
    edit({
      title: { en: 'Meeting hours', ru: 'Часы для встреч' },
      values: {
        days: (calendar?.days ?? []).join(','), from: calendar?.from ?? '', to: calendar?.to ?? '',
        timezone: calendar?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone, booking: calendar?.booking ?? '',
      },
      fields: () => [
        { key: 'days', type: 'many', label: { en: 'Days', ru: 'Дни' }, options: WEEKDAYS.map((label, i) => ({ id: String(i), label })) },
        { key: 'from', type: 'time', label: { en: 'From', ru: 'С' } },
        { key: 'to', type: 'time', label: { en: 'To', ru: 'До' } },
        { key: 'timezone', label: { en: 'Your time zone', ru: 'Твой часовой пояс' }, hint: { en: 'Such as Asia/Jerusalem. Visitors see their own local time.', ru: 'Например, Asia/Jerusalem. Гости видят своё местное время.' } },
        { key: 'booking', label: { en: 'Google booking page', ru: 'Страница записи Google' }, hint: { en: 'Link from Google Calendar: Create, Appointment schedule, Share.', ru: 'Ссылка из Google Календаря: Создать, Расписание встреч, Поделиться.' } },
      ],
      check: (v) => {
        if (!v.days) return { en: 'Pick at least one day.', ru: 'Выбери хотя бы один день.' }
        if (!v.from || !v.to || v.from >= v.to) return { en: 'The end has to be later than the start.', ru: 'Конец должен быть позже начала.' }
        try { new Intl.DateTimeFormat('en', { timeZone: v.timezone.trim() || 'x' }) } catch { return { en: 'I don’t know this time zone. Try Asia/Jerusalem or Europe/Berlin.', ru: 'Такого часового пояса нет. Попробуй Asia/Jerusalem или Europe/Berlin.' } }
        if (v.booking.trim() && !toLink(v.booking)?.startsWith('https:')) return { en: 'The booking page should be an https link.', ru: 'Страница записи должна быть ссылкой https.' }
        return null
      },
      onSave: (v) => {
        const next: CalendarSettings = {
          days: v.days.split(',').map(Number), from: v.from, to: v.to, timezone: v.timezone.trim(), booking: v.booking.trim() ? toLink(v.booking) : null,
        }
        update(() => ({ calendar: next }))
      },
      remove: calendar ? { label: { en: 'remove the calendar', ru: 'убрать календарь' }, run: () => update(() => ({ calendar: null })) } : undefined,
    })

  const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const dayName = (d: Day) =>
    d.open
      ? new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short' }).format(Date.parse(d.open[0]))
      : new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.parse(d.date))
  const days = (fresh?.days ?? (owner ? blankWeek() : [])).filter((d) => !d.open || Date.parse(d.open[1]) > now || owner)
  const sample = days.find((d) => d.open)?.open?.map(Date.parse)
  const ticks = sample ? Array.from({ length: Math.floor((sample[1] - sample[0]) / HOUR) + 1 }, (_, i) => sample[0] + i * HOUR) : []

  return (
    <section className="week" aria-labelledby="week-h">
      <div className="row">
        <h2 id="week-h"><Text id="calendar.title" /></h2>
        {fresh && (
          <p className="legend"><i className="free" />{t({ en: 'free', ru: 'свободно' })}<i className="taken" />{t({ en: 'busy', ru: 'занято' })}</p>
        )}
      </div>

      {days.length > 0 && (
        <div className="box">
          {sample && (
            <div className="ticks" aria-hidden="true">
              <span />
              <div>{ticks.map((x) => <span key={x} style={{ left: ((x - sample[0]) / (sample[1] - sample[0])) * 100 + '%' }}>{time.format(x).replace(/:00$/, '')}</span>)}</div>
            </div>
          )}
          <ul>
            {days.map((d) => {
              const [open, close] = d.open?.map(Date.parse) ?? [0, 1]
              const free = freeSpans(d, now)
              const place = ([a, b]: [number, number]) => ({ left: ((a - open) / (close - open)) * 100 + '%', width: ((b - a) / (close - open)) * 100 + '%' })
              const cakes = owner ? birthdays.filter((b) => isOn(b, d.date)) : []
              return (
                <li key={d.date}>
                  <b>{dayName(d)}</b>
                  <div>
                    {d.open ? (
                      <div className="slots" role="img" aria-label={free.length ? `${t({ en: 'Free', ru: 'Свободно' })}: ${free.map((s) => s.map((x) => time.format(x)).join('–')).join(', ')}` : t({ en: 'No free time', ru: 'Свободного времени нет' })}>
                        {free.map((s) => <i key={s[0]} style={place(s)} title={s.map((x) => time.format(x)).join('–')} />)}
                      </div>
                    ) : (
                      <div className="slots off">{fresh ? t({ en: 'no meetings', ru: 'без встреч' }) : ''}</div>
                    )}
                    {cakes.map((b) => <span key={b.id} className="cake">{t({ en: 'Birthday', ru: 'День рождения' })}: {b.name}</span>)}
                  </div>
                </li>
              )
            })}
          </ul>
          {fresh && <p className="hint">{t({ en: 'Times are in your time zone', ru: 'Время в твоём часовом поясе' })} ({Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_', ' ')}).</p>}
        </div>
      )}

      {owner && !fresh && (
        <p className="note">
          {calendar
            ? t({ en: 'Busy times aren’t connected on this computer. Visitors see them on the live site once Google Calendar is connected (see README).', ru: 'На этом компьютере занятое время не подключено. На сайте гости увидят его, когда будет подключён Google Календарь (см. README).' })
            : t({ en: 'Visitors don’t see the calendar until you set your meeting hours.', ru: 'Гости не увидят календарь, пока не заданы часы для встреч.' })}
        </p>
      )}
      {(owner || calendar?.booking) && (
        <div className="toolbar">
          {calendar?.booking && <a className="btn save" href={calendar.booking} target="_blank" rel="noreferrer">{t({ en: 'Book a meeting', ru: 'Записаться на встречу' })}</a>}
          {owner && <button className="btn" onClick={settings}>{calendar ? t({ en: 'Meeting hours', ru: 'Часы для встреч' }) : t({ en: 'Set meeting hours', ru: 'Задать часы для встреч' })}</button>}
        </div>
      )}
    </section>
  )
}
