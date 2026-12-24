/** Years are typed freely: "2019", "2015–2019", "2023–", "since 2023". Everything here is about reading them. */

const DASH = '[-–—]'
const OPEN_END = new RegExp(`${DASH}\\s*(now|present|today|сейчас|настоящее время|н\\.? ?в\\.?|היום|כיום)?\\s*$`, 'i')
const SINCE = /^(since|from|с|מאז)\s/i

/** First and last year; null = no year in there. Something that still goes on ends in Infinity. */
export function span(years: string): { from: number; to: number } | null {
  const text = years.trim()
  const found = text.match(/(?<!\d)\d{4}(?!\d)/g)?.map(Number)
  if (!found) return null
  const open = OPEN_END.test(text) || (found.length === 1 && SINCE.test(text))
  return { from: found[0], to: open ? Infinity : found.at(-1)! }
}

/** Newest first; things without a year go to a list of their own, in the order they were added. */
export function arrange<T extends { years: string }>(items: T[]): { dated: T[]; undated: T[] } {
  const dated = items.filter((x) => span(x.years)).sort((a, b) => {
    const [x, y] = [span(a.years)!, span(b.years)!]
    return (y.to === x.to ? 0 : y.to - x.to) || y.from - x.from
  })
  return { dated, undated: items.filter((x) => !span(x.years)) }
}

/** "2015-2019" gets a proper dash, "2023-" becomes "2023–now". */
export const neat = (years: string, now: string) =>
  years.trim().replace(new RegExp(`(\\d{4})\\s*${DASH}\\s*(?=\\d{4})`, 'g'), '$1–').replace(new RegExp(`(\\d{4})\\s*${DASH}$`), `$1–${now}`)
