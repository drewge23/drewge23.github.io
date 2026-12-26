import type { Lang } from '../core/i18n'

/** The box, sorted by what a word is for, so that a beginner knows where to look. `poems` = words from the poems on the site. */
export type Kind = 'things' | 'does' | 'how' | 'small' | 'poems'
export const KINDS: Kind[] = ['things', 'does', 'how', 'small', 'poems']
type Box = Record<Exclude<Kind, 'poems'>, string[]>
const box = (things: string, does: string, how: string, small: string): Box =>
  ({ things: things.split(' '), does: does.split(' '), how: how.split(' '), small: small.split(' ') })

const EN = box(
  'moon tea knight road rain cat window morning sea snow light name river mountain bread breath shadow summer street bird',
  'waits sings forgets walks opens keeps falls remembers laughs drinks sleeps',
  'quiet slow small blue last warm almost again never here tomorrow',
  'the a my your and but not in under without is was will be I you we it')
const RU = box(
  'луна чай конь дорога дождь кот окно утро море снег свет имя река гора хлеб тень лето улица птица',
  'ждёт поёт забывает идёт открывает хранит падает помнит смеётся молчит спит',
  'тихо медленно маленький синий последний тёплый почти снова никогда здесь завтра',
  'я ты мы и но не в на под без как где это мой твоя')
const SHOWN: Record<Exclude<Kind, 'poems'>, number> = { things: 8, does: 6, how: 6, small: 8 }

export function words(lang: Lang, poems: string[], random = Math.random): Record<Kind, string[]> {
  const own = lang === 'ru' ? RU : EN, mine = Object.values(own).flat()
  const theirs = lang === 'ru' ? [...new Set(poems.join(' ').toLowerCase().match(/[а-яё]+(?:-[а-яё]+)*/g) ?? [])].filter((w) => w.length > 2 && !mine.includes(w)) : []
  const some = (list: string[], n: number) => list.map((w) => [random(), w] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, w]) => w)
  return { things: some(own.things, SHOWN.things), does: some(own.does, SHOWN.does), how: some(own.how, SHOWN.how), small: some(own.small, SHOWN.small), poems: some(theirs, 8) }
}

/**
 * Beginnings with gaps, to fill in word by word. "/" is a new line, (a|b|c) is a gap and what fits in it.
 * Every choice has to agree with the words around it.
 */
const STARTS: Record<'en' | 'ru', string[]> = {
  en: [
    'The (moon|river|cat|window) / is still (awake|asleep|blue|listening) / I (drink my tea|count the stars|open the door|say nothing) / and (wait|smile|breathe|remember)',
    'Somewhere a (bird|train|child|door) / (sings|sleeps|laughs|waits) / without (me|a name|a map|hurry)',
    'If (snow falls|the lights go out|summer returns|the city goes quiet) / I will (open a window|put the kettle on|write to you|go outside) / and (begin again|stay a while|call it home)',
    'My (shadow|silence|bicycle|river) / (walks|sleeps|hums|waits) beside me / and never asks (why|where|how long|your name)',
    'Thank you (rain|cat|morning|tea) / for (the quiet|this light|the warm house|laughing) / (come back|stay with me|see you) tomorrow',
  ],
  ru: [
    '(Утро|Море|Окно|Лето) ещё спит / а я уже (пью чай|смотрю в окно|иду к тебе|помню сон) / и (тихо|медленно|легко|спокойно) (дышу|жду|улыбаюсь|молчу)',
    'Там где (река|дорога|улица|тропа) (кончается|молчит|поворачивает) / живёт (кот|воробей|ветер|конь) / и (никого не ждёт|пьёт чай|помнит меня|смотрит на луну)',
    'Если (пойдёт снег|погаснет свет|вернётся лето|замолчит город) / я (открою окно|поставлю чайник|напишу тебе|выйду во двор) / и (всё начнётся снова|станет тихо|никуда не денусь)',
    'Моя (тень|река|птица|тишина) / (идёт|летит|спит|поёт) рядом / и ни о чём не (спрашивает|помнит|жалеет)',
    'Спасибо (дождь|кот|снег|чай) / за (тишину|это утро|тёплый дом|смех) / завтра (приходи снова|будет тепло|поговорим)',
  ],
}
/** One tile: a word, or a gap with everything that fits. */
export type Piece = { word: string; fits?: string[] }
const read = (s: string): Piece[][] =>
  s.split(' / ').map((line) => [...line.matchAll(/\(([^)]+)\)|[^\s()]+/g)].map((m) => (m[1] ? { word: '', fits: m[1].split('|') } : { word: m[0] })))
export const starts = (lang: Lang) => STARTS[lang === 'ru' ? 'ru' : 'en'].map(read)

/** Puts tiles into even lines: whatever is about as high as its neighbour belongs to the same line. `wide` = how wide each word is. */
export const STEP = 48
export function tidy<T extends { x: number; y: number }>(tiles: T[], width: number, wide: (tile: T) => number): T[] {
  const lines: T[][] = []
  for (const tile of [...tiles].sort((a, b) => a.y - b.y)) {
    const line = lines[lines.length - 1]
    if (line && tile.y - line[0].y < STEP * 0.6) line.push(tile)
    else lines.push([tile])
  }
  let row = 0
  return lines.flatMap((line) => {
    let x = 18
    const out = line.sort((a, b) => a.x - b.x).map((tile) => {
      const w = wide(tile)
      if (x > 18 && x + w > width - 10) { x = 18; row++ }
      const next = { ...tile, x: x / width, y: 22 + row * STEP }
      x += w + 8
      return next
    })
    row++
    return out
  })
}
