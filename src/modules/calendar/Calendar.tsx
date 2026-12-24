import { useSyncExternalStore } from 'react'
import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { EditText, Text } from '../../ui/bits'
import { useEditor } from '../../ui/Editor'
import { outside, useOwner } from '../../ui/entries'
import { upcoming } from '../birthdays/data'
import { Booking } from './Booking'
import { bookingUrl, calendarId, calendarUrl, type View } from './google'
import { MyWeek } from './MyWeek'

const phone = matchMedia('(max-width: 599px)')
/** Phones and other screens without a mouse. */
const touch = matchMedia('(max-width: 599px), (hover: none)')
const useMedia = (m: MediaQueryList) => useSyncExternalStore((f) => (m.addEventListener('change', f), () => m.removeEventListener('change', f)), () => m.matches)

/** Visitors get the Google booking page; Andrei gets his own Google Calendar. */
export function Calendar() {
  const { t } = useI18n()
  const { booking, bookingRows, bookingWeeks } = useContent()
  const narrow = useMedia(touch)
  if (useOwner()) return <Mine />
  if (!booking) return null
  return (
    <section className="calendar" id="booking" aria-labelledby="calendar-h">
      <h2 id="calendar-h"><Text id="booking.title" /></h2>
      <div className="frame"><Booking url={booking} rows={bookingRows} weeks={bookingWeeks} narrow={narrow} /></div>
      <p className="hint"><a href={booking} {...outside}>{t({ en: 'Open the booking page in a new tab', ru: 'Открыть страницу записи в новой вкладке' })}</a></p>
    </section>
  )
}

function Mine() {
  const { t, lang } = useI18n()
  const { myCalendar, booking, bookingRows, bookingWeeks, birthdays, text, update } = useContent()
  const edit = useEditor()
  const small = useMedia(phone)
  const soon = birthdays.map((b) => ({ b, ...upcoming(b, new Date()) })).filter((x) => x.days < 7).sort((x, y) => x.days - y.days)
  const day = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

  const settings = () =>
    edit({
      title: { en: 'Calendar', ru: 'Календарь' },
      values: { id: myCalendar?.id ?? '', view: myCalendar?.view ?? 'WEEK', booking: booking ?? '', rows: String(bookingRows), weeks: String(bookingWeeks) },
      fields: () => [
        {
          key: 'id', label: { en: 'Your Google Calendar (only you see it)', ru: 'Твой Google Календарь (видишь только ты)' },
          hint: { en: 'For your main calendar, your Gmail address. For another one, its Calendar ID: Settings, the calendar, Integrate calendar.', ru: 'Для основного календаря это адрес Gmail. Для другого нужен идентификатор: Настройки, календарь, «Интеграция календаря».' },
        },
        {
          key: 'view', type: 'pick', label: { en: 'View', ru: 'Вид' },
          options: [{ id: 'WEEK', label: { en: 'Week', ru: 'Неделя' } }, { id: 'MONTH', label: { en: 'Month', ru: 'Месяц' } }, { id: 'AGENDA', label: { en: 'List', ru: 'Список' } }],
        },
        {
          key: 'booking', type: 'area', label: { en: 'Booking page (for visitors)', ru: 'Страница записи (для гостей)' },
          hint: { en: 'In Google Calendar on a computer, hover over the booking page: Options, Sharing options, Website embed, Inline booking page, Copy code. Paste the code here.', ru: 'В Google Календаре на компьютере наведи курсор на страницу записи: параметры, параметры доступа, встраивание на сайт, встроенная страница, скопировать код. Вставь код сюда.' },
        },
        {
          key: 'rows', label: { en: 'Most free times in one day', ru: 'Сколько окошек бывает за день' },
          hint: { en: 'Sets the height of the booking frame. If you offer more times than this, the last ones would be cut off.', ru: 'От этого зависит высота окна записи. Если окошек больше, последние не поместятся.' },
        },
        {
          key: 'weeks', label: { en: 'Weeks people can book', ru: 'На сколько недель можно записаться' },
          hint: { en: 'Counting from today. The arrow stops there, so nobody lands on empty weeks. Change it together with the booking window in Google.', ru: 'Считая от сегодня. Дальше стрелка не ведёт, чтобы никто не попал на пустые недели. Меняй вместе с настройкой в Google.' },
        },
      ],
      check: (v) =>
        v.id.trim() && !calendarId(v.id) ? { en: 'This isn’t a calendar ID. It looks like an email address.', ru: 'Это не идентификатор календаря. Он похож на адрес почты.' }
        : v.booking.trim() && !bookingUrl(v.booking) ? { en: 'I need the embed code of the booking page. Short calendar.app.google links can’t be shown on a site.', ru: 'Нужен код для встраивания страницы записи. Короткие ссылки calendar.app.google на сайте не показываются.' }
        : !/^\d+$/.test(v.rows.trim()) || +v.rows < 1 || +v.rows > 24 ? { en: 'The number of free times should be from 1 to 24.', ru: 'Окошек должно быть от 1 до 24.' }
        : !/^\d+$/.test(v.weeks.trim()) || +v.weeks < 1 || +v.weeks > 52 ? { en: 'The number of weeks should be from 1 to 52.', ru: 'Недель должно быть от 1 до 52.' }
        : null,
      onSave: (v) => {
        const id = calendarId(v.id)
        update(() => ({ myCalendar: id ? { id, view: v.view as View } : null, booking: bookingUrl(v.booking), bookingRows: Number(v.rows), bookingWeeks: Number(v.weeks) }))
      },
    })

  return (
    <section className="calendar" aria-labelledby="calendar-h">
      <h2 id="calendar-h"><Text id="calendar.title" /></h2>
      {myCalendar ? (
        <>
          <div className="frame">
            {myCalendar.view === 'WEEK' && !small ? <MyWeek calendar={myCalendar} /> : (
              <iframe
                src={calendarUrl(small && myCalendar.view === 'WEEK' ? { ...myCalendar, view: 'AGENDA' } : myCalendar, lang, Intl.DateTimeFormat().resolvedOptions().timeZone)}
                title={t({ en: 'Your Google Calendar', ru: 'Твой Google Календарь' })}
                loading="lazy"
              />
            )}
          </div>
          <p className="hint">{t({ en: 'Only you see this. If it stays empty or asks for access, sign in to Google in this browser.', ru: 'Это видно только тебе. Если календарь пустой или просит доступ, войди в Google в этом браузере.' })}</p>
        </>
      ) : (
        <p className="note">{t({ en: 'Add your Google Calendar to see it here. Visitors never see it.', ru: 'Добавь свой Google Календарь, и он появится здесь. Гости его не увидят.' })}</p>
      )}
      {soon.length > 0 && (
        <ul className="cakes" aria-label={t({ en: 'Birthdays this week', ru: 'Дни рождения на этой неделе' })}>
          {soon.map(({ b, date }) => <li key={b.id}>{t({ en: 'Birthday', ru: 'День рождения' })}: {b.name}, {day.format(date)}</li>)}
        </ul>
      )}
      <p className="aside">
        {booking
          ? <>{t({ en: 'Visitors see your booking page:', ru: 'Гости видят страницу записи:' })} “{text('booking.title')}”<EditText id="booking.title" /></>
          : t({ en: 'Visitors don’t see this section until you add your booking page.', ru: 'Гости не увидят этот раздел, пока не добавлена страница записи.' })}
      </p>
      <div className="toolbar">
        <button className="btn" onClick={settings}>{t({ en: 'Calendar settings', ru: 'Настроить календарь' })}</button>
        <a className="btn" href="https://calendar.google.com/" {...outside}>{t({ en: 'Open Google Calendar', ru: 'Открыть Google Календарь' })}</a>
      </div>
    </section>
  )
}
