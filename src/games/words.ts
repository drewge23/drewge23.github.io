import type { Lang } from '../core/i18n'

/** Plain words to start with; once there are poems on the site, their words join in. */
const EN = 'the a my your and but not in under without is was will be I you we it moon tea knight road rain cat window morning sea snow light name river mountain bread breath shadow summer street bird quiet slow small blue last warm almost again never here tomorrow waits sings forgets walks opens keeps falls remembers laughs drinks'
const RU = 'я ты мы и но не в на под без как где это мой твоя луна чай конь дорога дождь кот окно утро море снег свет имя река гора хлеб тень лето улица птица тихо медленно маленький синий последний тёплый почти снова никогда здесь завтра ждёт поёт забывает идёт открывает хранит падает помнит смеётся молчит'
const LINKS: Record<'en' | 'ru', number> = { en: 18, ru: 15 }

export function words(lang: Lang, poems: string[], random = Math.random): string[] {
  const own = lang === 'ru' ? RU.split(' ') : EN.split(' ')
  const links = own.slice(0, LINKS[lang === 'ru' ? 'ru' : 'en']), rest = own.slice(links.length)
  const theirs = lang === 'ru' ? [...new Set(poems.join(' ').toLowerCase().match(/[а-яё]+(?:-[а-яё]+)*/g) ?? [])].filter((w) => w.length > 2 && !own.includes(w)) : []
  const some = (list: string[], n: number) => list.map((w) => [random(), w] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, w]) => w)
  const fromPoems = some(theirs, 18)
  return some([...some(links, 13), ...fromPoems, ...some(rest, 34 - 13 - fromPoems.length)], 34)
}
