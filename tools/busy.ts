import ICAL from 'ical.js'

/**
 * Turns a private Google Calendar feed into "busy / free" for the week ahead.
 * Names, places and guests are never copied. Only time inside the meeting hours is
 * looked at, rounded to 15 minutes, so the result says nothing about the rest of the day.
 */
export type CalendarSettings = {
  timezone: string
  /** 0 = Sunday … 6 = Saturday */
  days: number[]
  /** "10:00" */
  from: string
  to: string
  booking: string | null
}
type Span = [number, number]
export type Day = { date: string; open: [string, string] | null; busy: [string, string][] }
export type Week = { generated: string; days: Day[] }

const STEP = 15 * 60_000
const DAY = 86_400_000

function wall(at: number, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(at)
  const n = (type: string) => Number(parts.find((p) => p.type === type)!.value)
  return { y: n('year'), m: n('month'), d: n('day'), utc: Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) }
}

/** The moment a clock in `timezone` shows this time. */
export function instant(timezone: string, y: number, m: number, d: number, h = 0, min = 0): number {
  const want = Date.UTC(y, m - 1, d, h, min)
  let at = want
  for (let i = 0; i < 2; i++) at += want - wall(at, timezone).utc
  return at
}

function toInstant(t: ICAL.Time, timezone: string): number {
  // whole days and times without a zone mean "on Andrei's clock"
  if (t.isDate || !t.zone || t.zone.tzid === 'floating') return instant(timezone, t.year, t.month, t.day, t.hour, t.minute)
  return t.toUnixTime() * 1000
}

export function busySpans(ics: string, timezone: string, from: number, to: number): Span[] {
  const root = new ICAL.Component(ICAL.parse(ics))
  ICAL.TimezoneService.reset()
  for (const z of root.getAllSubcomponents('vtimezone')) ICAL.TimezoneService.register(z)
  const me = String(root.getFirstPropertyValue('x-wr-calname') ?? '').toLowerCase()

  const counts = (c: ICAL.Component) =>
    c.getFirstPropertyValue('transp') !== 'TRANSPARENT' &&
    c.getFirstPropertyValue('status') !== 'CANCELLED' &&
    !c.getAllProperties('attendee').some(
      (a) => a.getParameter('partstat') === 'DECLINED' && String(a.getFirstValue()).toLowerCase() === 'mailto:' + me,
    )

  const spans: Span[] = []
  const add = (c: ICAL.Component, start: ICAL.Time, end: ICAL.Time) => {
    const span: Span = [toInstant(start, timezone), toInstant(end, timezone)]
    if (counts(c) && span[1] > span[0] && span[1] > from && span[0] < to) spans.push(span)
  }

  const series = new Map<string, ICAL.Component>()
  const changed = new Map<string, ICAL.Component[]>()
  for (const c of root.getAllSubcomponents('vevent')) {
    const uid = String(c.getFirstPropertyValue('uid'))
    if (c.hasProperty('recurrence-id')) changed.set(uid, [...(changed.get(uid) ?? []), c])
    else series.set(uid, c)
  }
  // one moved or edited meeting of a series counts at its new time
  for (const list of changed.values())
    for (const c of list) {
      const e = new ICAL.Event(c, { exceptions: [] })
      add(c, e.startDate, e.endDate)
    }
  for (const [uid, c] of series) {
    const event = new ICAL.Event(c, { exceptions: changed.get(uid) ?? [] })
    if (!event.isRecurring()) {
      add(c, event.startDate, event.endDate)
      continue
    }
    const each = event.iterator()
    for (let next = each.next(), i = 0; next && i < 20_000; next = each.next(), i++) {
      if (toInstant(next, timezone) >= to) break
      const { item, startDate, endDate } = event.getOccurrenceDetails(next)
      if (item === event) add(c, startDate, endDate)
    }
  }
  return spans
}

function merge(spans: Span[]): Span[] {
  const out: Span[] = []
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    const last = out.at(-1)
    if (last && a <= last[1]) last[1] = Math.max(last[1], b)
    else out.push([a, b])
  }
  return out
}

export function weekAhead(ics: string, s: CalendarSettings, now: number): Week {
  const today = wall(now, s.timezone)
  const spans = busySpans(ics, s.timezone, now - DAY, now + 9 * DAY)
  const iso = (t: number) => new Date(t).toISOString()
  const [fromH, fromM] = s.from.split(':').map(Number)
  const [toH, toM] = s.to.split(':').map(Number)
  const days = Array.from({ length: 7 }, (_, i): Day => {
    const date = new Date(Date.UTC(today.y, today.m - 1, today.d + i))
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    const key = date.toISOString().slice(0, 10)
    if (!s.days.includes(date.getUTCDay())) return { date: key, open: null, busy: [] }
    const open = instant(s.timezone, y, m, d, fromH, fromM)
    const close = instant(s.timezone, y, m, d, toH, toM)
    const busy = merge(
      spans
        .filter(([a, b]) => b > open && a < close)
        .map(([a, b]): Span => [Math.max(open, Math.floor(a / STEP) * STEP), Math.min(close, Math.ceil(b / STEP) * STEP)]),
    )
    return { date: key, open: [iso(open), iso(close)], busy: busy.map(([a, b]) => [iso(a), iso(b)]) }
  })
  return { generated: iso(now), days }
}

/** null = the feed can't be used. The address is a secret, so it is never part of an error. */
export async function fetchWeek(url: string, settings: CalendarSettings): Promise<Week | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
      if (res.ok) return weekAhead(await res.text(), settings, Date.now())
    } catch {
      /* try again */
    }
    await new Promise((r) => setTimeout(r, 1500))
  }
  return null
}
