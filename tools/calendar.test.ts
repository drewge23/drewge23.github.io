import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bookingUrl, calendarId, calendarUrl } from '../src/modules/calendar/google.ts'

const page = 'https://calendar.google.com/calendar/appointments/schedules/AcZ_s-1?gv=true'

test('booking page: embed code and long links work', () => {
  assert.equal(bookingUrl(`<!-- Google --><iframe src="${page}" style="border: 0" width="100%" height="600" frameborder="0"></iframe>`), page)
  assert.equal(bookingUrl('https://calendar.google.com/calendar/u/0/appointments/schedules/AcZ_s-1'), page)
  assert.equal(bookingUrl('https://calendar.google.com/calendar/appointments/AcZ_s-1?gv=true&amp;x=1'), 'https://calendar.google.com/calendar/appointments/AcZ_s-1?gv=true')
})

test('booking page: nothing but Google booking pages can be framed', () => {
  for (const bad of [
    '', 'https://calendar.app.google/abc', 'https://evil.test/calendar/appointments/schedules/x', 'javascript:alert(1)',
    'http://calendar.google.com/calendar/appointments/schedules/x', 'https://calendar.google.com.evil.test/calendar/appointments/x',
    'https://calendar.google.com/calendar/embed?src=me@example.com', '<iframe src="https://evil.test/"></iframe>',
  ]) assert.equal(bookingUrl(bad), null, bad)
})

test('calendar ID: an email, a group ID or embed code', () => {
  assert.equal(calendarId(' me@example.com '), 'me@example.com')
  assert.equal(calendarId('<iframe src="https://calendar.google.com/calendar/embed?src=abc%40group.calendar.google.com&amp;ctz=UTC"></iframe>'), 'abc@group.calendar.google.com')
  for (const bad of ['', 'hello', 'https://evil.test/?src=me@example.com', 'a b@example.com']) assert.equal(calendarId(bad), null, bad)
})

test('the calendar has a fixed view and no controls', () => {
  const p = new URL(calendarUrl({ id: 'a+b@example.com', view: 'WEEK' }, 'en', 'Asia/Jerusalem')).searchParams
  assert.deepEqual([p.get('src'), p.get('mode'), p.get('showNav'), p.get('showTabs')], ['a+b@example.com', 'WEEK', '0', '0'])
})

test('the week can start on any day', () => {
  const start = (day?: number) => new URL(calendarUrl({ id: 'a@example.com', view: 'WEEK' }, 'en', 'UTC', day)).searchParams.get('wkst')
  assert.deepEqual([start(), start(0), start(3), start(6)], ['2', '1', '4', '7'])
})
