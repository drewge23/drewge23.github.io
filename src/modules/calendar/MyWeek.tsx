import { useI18n } from '../../core/i18n'
import { Crop, useWidth } from './Crop'
import { calendarUrl, type MyCalendar } from './google'

/** Measured on Google's calendar frame (December 2026), in its own pixels. */
const HEAD = 96, ALL_DAY = 24.5, HOUR = 48, HEIGHT = 1420, EDGE = 12
const FIRST_HOUR = 8, LAST_HOUR = 20
/** Drawn a bit smaller than Google does, so that the day fits on a screen. */
const SCALE = 0.9
/** Hours seen at once; the rest of the day is a scroll away. The half shows that there is more. */
const SEEN = 6.5

/**
 * Google always starts the day at midnight and picks its own scroll position. A frame tall enough for 24 hours
 * doesn't scroll at all, so it is shown twice: the dates on top, and below them the hours that matter,
 * in a box of ours that scrolls and starts at the first hour.
 */
export function MyWeek({ calendar }: { calendar: MyCalendar }) {
  const { t, lang } = useI18n()
  const [box, room] = useWidth()
  const width = Math.round(room / SCALE) + 2 * EDGE
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const src = calendarUrl(calendar, lang, Intl.DateTimeFormat().resolvedOptions().timeZone, yesterday.getDay())
  const title = t({ en: 'Your Google Calendar', ru: 'Твой Google Календарь' })
  const side = { x: EDGE, w: width - 2 * EDGE }
  const from = HEAD + FIRST_HOUR * HOUR - 12
  return (
    <div ref={box}>
      {room > 0 && <>
      <div className="week-days">
        <Crop src={src} title={title} width={width} height={HEIGHT} inert show={{ ...side, y: EDGE, h: HEAD + 1.5 * ALL_DAY - EDGE }} />
      </div>
      <div className="week-hours" role="region" aria-label={title} tabIndex={0} style={{ height: (12 + ALL_DAY + SEEN * HOUR) * SCALE }}>
        <Crop src={src} title={title} width={width} height={HEIGHT} show={{ ...side, y: from, h: HEAD + ALL_DAY + LAST_HOUR * HOUR + 14 - from }} />
      </div>
      </>}
    </div>
  )
}
