export type View = 'WEEK' | 'MONTH' | 'AGENDA'
export type MyCalendar = { id: string; view: View }

/** The address inside pasted embed code, or the text itself. */
const address = (input: string) => (/\bsrc=["']([^"']+)["']/.exec(input)?.[1] ?? input).replaceAll('&amp;', '&').trim()
/** Only Google Calendar's own pages may be framed. */
function google(input: string): URL | null {
  try {
    const url = new URL(address(input))
    return url.protocol === 'https:' && url.host === 'calendar.google.com' ? url : null
  } catch {
    return null
  }
}

/** Accepts a calendar ID (for a main calendar that is the email) or Google's embed code. */
export function calendarId(input: string): string | null {
  const id = google(input)?.searchParams.get('src') ?? input.trim()
  return /^[\w.%+#-]+@[\w.-]+\.[a-z]+$/i.test(id) ? id : null
}

/** Accepts a booking page's embed code or long link. Short calendar.app.google links refuse to be framed. */
export function bookingUrl(input: string): string | null {
  const page = /^\/calendar\/(?:u\/\d+\/)?(appointments\/(?:schedules\/)?[\w-]+)\/?$/.exec(google(input)?.pathname ?? '')?.[1]
  return page ? `https://calendar.google.com/calendar/${page}?gv=true` : null
}

/** A fixed view with Google's own controls switched off. `firstDay`: 0 = Sunday, like Date.getDay(). */
export function calendarUrl({ id, view }: MyCalendar, lang: string, timeZone: string, firstDay = lang === 'he' ? 0 : 1): string {
  const off = ['Title', 'Nav', 'Date', 'Print', 'Tabs', 'Calendars', 'Tz'].map((part) => ['show' + part, '0'])
  return 'https://calendar.google.com/calendar/embed?' + new URLSearchParams([
    ['src', id], ['mode', view], ['ctz', timeZone], ['hl', lang], ['wkst', String(firstDay + 1)], ...off,
  ])
}
