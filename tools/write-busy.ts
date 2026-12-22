/** Runs after the build on GitHub: adds busy.json to the site. Its log is public, so it stays vague. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fetchWeek } from './busy.ts'

const url = process.env.CALENDAR_ICS_URL
const settings = existsSync('content/public.json') ? JSON.parse(readFileSync('content/public.json', 'utf8')).calendar : null

if (!url || !settings) console.log('No calendar connected, skipping.')
else {
  const week = await fetchWeek(url, settings)
  if (week) {
    writeFileSync('dist/busy.json', JSON.stringify(week))
    console.log('Calendar added.')
  } else console.log('::warning::The calendar could not be read. The site is published without it.')
}
