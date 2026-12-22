import assert from 'node:assert/strict'
import { test } from 'node:test'
import { instant, weekAhead, type CalendarSettings } from './busy.ts'

const settings: CalendarSettings = { timezone: 'Asia/Jerusalem', days: [0, 1, 2, 3, 4], from: '10:00', to: '18:00', booking: null }
// Tuesday 6 January 2026, 08:00 in Jerusalem (UTC+2)
const now = Date.UTC(2026, 0, 6, 6)
const zone = `BEGIN:VTIMEZONE
TZID:Asia/Jerusalem
BEGIN:STANDARD
TZOFFSETFROM:+0300
TZOFFSETTO:+0200
DTSTART:19701025T020000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
BEGIN:DAYLIGHT
TZOFFSETFROM:+0200
TZOFFSETTO:+0300
DTSTART:19700327T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1FR
END:DAYLIGHT
END:VTIMEZONE`
const event = (uid: string, ...lines: string[]) => ['BEGIN:VEVENT', 'UID:' + uid, 'SUMMARY:SECRET NAME', ...lines, 'END:VEVENT'].join('\n')
const week = (...events: string[]) =>
  weekAhead(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:x', 'X-WR-CALNAME:me@example.com', zone, ...events, 'END:VCALENDAR'].join('\n').replaceAll('\n', '\r\n'), settings, now)
const TZ = ';TZID=Asia/Jerusalem:'
const busyOn = (w: ReturnType<typeof week>, date: string) => w.days.find((d) => d.date === date)!.busy.map((b) => b.map((t) => t.slice(11, 16)).join('-'))

test('seven days from today, closed on days off, nothing but times', () => {
  const w = week(event('a', `DTSTART${TZ}20260106T120000`, `DTEND${TZ}20260106T130000`))
  assert.equal(w.days.length, 7)
  assert.equal(w.days[0].date, '2026-01-06')
  assert.deepEqual(w.days[0].open, ['2026-01-06T08:00:00.000Z', '2026-01-06T16:00:00.000Z'])
  assert.equal(w.days.find((d) => d.date === '2026-01-09')!.open, null)
  assert.deepEqual(busyOn(w, '2026-01-06'), ['10:00-11:00'])
  assert.equal(JSON.stringify(w).includes('SECRET'), false)
})

test('clips to meeting hours, rounds outwards, merges overlaps', () => {
  const w = week(
    event('early', `DTSTART${TZ}20260107T070000`, `DTEND${TZ}20260107T102000`),
    event('overlap', `DTSTART${TZ}20260107T102500`, `DTEND${TZ}20260107T110500`),
    event('night', `DTSTART${TZ}20260107T200000`, `DTEND${TZ}20260107T230000`),
  )
  assert.deepEqual(busyOn(w, '2026-01-07'), ['08:00-09:15'])
})

test('weekly series with a skipped, a moved and a cancelled meeting', () => {
  const w = week(
    event('s', `DTSTART${TZ}20251201T150000`, `DTEND${TZ}20251201T160000`, 'RRULE:FREQ=DAILY', `EXDATE${TZ}20260107T150000`),
    event('s', `RECURRENCE-ID${TZ}20260108T150000`, `DTSTART${TZ}20260108T110000`, `DTEND${TZ}20260108T120000`),
    event('s', `RECURRENCE-ID${TZ}20260111T150000`, `DTSTART${TZ}20260111T150000`, `DTEND${TZ}20260111T160000`, 'STATUS:CANCELLED'),
    event('s', `RECURRENCE-ID${TZ}20260301T150000`, `DTSTART${TZ}20260112T100000`, `DTEND${TZ}20260112T110000`),
  )
  assert.deepEqual(busyOn(w, '2026-01-06'), ['13:00-14:00'])
  assert.deepEqual(busyOn(w, '2026-01-07'), [])
  assert.deepEqual(busyOn(w, '2026-01-08'), ['09:00-10:00'])
  assert.deepEqual(busyOn(w, '2026-01-11'), [])
  assert.deepEqual(busyOn(w, '2026-01-12'), ['08:00-09:00', '13:00-14:00'])
})

test('whole days, "free" events and declined invitations', () => {
  const w = week(
    event('trip', 'DTSTART;VALUE=DATE:20260107', 'DTEND;VALUE=DATE:20260108'),
    event('birthday', 'DTSTART;VALUE=DATE:20260108', 'DTEND;VALUE=DATE:20260109', 'TRANSP:TRANSPARENT'),
    event('no', 'DTSTART:20260111T090000Z', 'DTEND:20260111T100000Z', 'ATTENDEE;PARTSTAT=DECLINED:mailto:me@example.com'),
    event('utc', 'DTSTART:20260112T090000Z', 'DTEND:20260112T100000Z'),
  )
  assert.deepEqual(busyOn(w, '2026-01-07'), ['08:00-16:00'])
  assert.deepEqual(busyOn(w, '2026-01-08'), [])
  assert.deepEqual(busyOn(w, '2026-01-11'), [])
  assert.deepEqual(busyOn(w, '2026-01-12'), ['09:00-10:00'])
})

test('clock changes', () => {
  assert.equal(instant('Asia/Jerusalem', 2026, 1, 1, 10), Date.UTC(2026, 0, 1, 8))
  assert.equal(instant('Asia/Jerusalem', 2026, 7, 1, 10), Date.UTC(2026, 6, 1, 7))
  assert.equal(instant('Asia/Ho_Chi_Minh', 2026, 7, 1, 10), Date.UTC(2026, 6, 1, 3))
})
