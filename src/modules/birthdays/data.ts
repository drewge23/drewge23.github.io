export type Birthday = { id: string; name: string; day: number; month: number; year: number | null; note: string }

const DAY = 86_400_000
const leap = (y: number) => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1
const pad = (n: number, size = 2) => String(n).padStart(size, '0')

/** "14.03", "14.03.1990", "14/3/1990" → parts; null = not a real date. */
export function parseDate(input: string): Pick<Birthday, 'day' | 'month' | 'year'> | null {
  const m = /^(\d{1,2})[./\s-]+(\d{1,2})(?:[./\s-]+(\d{4}))?\.?$/.exec(input.trim())
  if (!m) return null
  const [day, month] = [Number(m[1]), Number(m[2])]
  const year = m[3] ? Number(m[3]) : null
  const d = new Date(Date.UTC(year ?? 2024, month - 1, day))
  if (d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null
  if (year && (year < 1900 || d.getTime() > Date.now())) return null
  return { day, month, year }
}
export const showDate = (b: Birthday) => `${pad(b.day)}.${pad(b.month)}${b.year ? '.' + b.year : ''}`

/** 29 February is celebrated on the 28th in ordinary years. */
const dayIn = (b: Birthday, year: number) => (b.month === 2 && b.day === 29 && !leap(year) ? 28 : b.day)
export const isOn = (b: Birthday, date: string) => {
  const [y, m, d] = date.split('-').map(Number)
  return b.month === m && dayIn(b, y) === d
}
export function upcoming(b: Birthday, today: Date): { days: number; turns: number | null; date: Date } {
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  let year = today.getFullYear()
  let at = Date.UTC(year, b.month - 1, dayIn(b, year))
  if (at < now) at = Date.UTC(++year, b.month - 1, dayIn(b, year))
  return { days: Math.round((at - now) / DAY), turns: b.year ? year - b.year : null, date: new Date(at) }
}

const escape = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
/** Calendar lines may be 75 bytes long; longer ones continue after a space. */
function fold(line: string) {
  let out = '', size = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (size + n > 74) { out += '\r\n '; size = 1 }
    out += ch
    size += n
  }
  return out
}
/** A file any calendar app can import: one yearly whole-day event each, marked "free". */
export function toIcs(list: Birthday[], title: (b: Birthday) => string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//me//birthdays//EN']
  for (const b of list) {
    const year = b.year ?? 2000
    const next = new Date(Date.UTC(year, b.month - 1, b.day + 1)).toISOString().slice(0, 10).replaceAll('-', '')
    lines.push(
      'BEGIN:VEVENT', `UID:${b.id}@me-birthdays`, 'DTSTAMP:' + stamp,
      `DTSTART;VALUE=DATE:${year}${pad(b.month)}${pad(b.day)}`, 'DTEND;VALUE=DATE:' + next,
      b.month === 2 && b.day === 29 ? 'RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1' : 'RRULE:FREQ=YEARLY',
      'SUMMARY:' + escape(title(b)), ...(b.note ? ['DESCRIPTION:' + escape(b.note)] : []),
      'TRANSP:TRANSPARENT', 'END:VEVENT',
    )
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n')
}
