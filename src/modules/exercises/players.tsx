import { useEffect, useState } from 'react'
import type { Exercise } from '../../content/site'
import { useI18n, type L } from '../../core/i18n'
import { iconSvg } from '../../ui/icons'
import { distances, jumps, place, SIZE } from './knight'

type Play = { item: Exercise; done: () => void }

/** Seconds since start, or null while stopped. Uses the clock, so a sleeping tab can't slow it down. */
function useClock(total: number, done: () => void) {
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const passed = start === null ? null : Math.max(0, (now - start) / 1000)
  const over = passed !== null && passed >= total
  useEffect(() => {
    if (start === null || over) return
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [start, over])
  useEffect(() => { if (over) done() }, [over]) // eslint-disable-line react-hooks/exhaustive-deps
  return { passed: over ? total : passed, over, begin: () => { setNow(Date.now()); setStart(Date.now()) }, stop: () => setStart(null) }
}

function StartStop({ clock }: { clock: ReturnType<typeof useClock> }) {
  const { t } = useI18n()
  const running = clock.passed !== null && !clock.over
  return (
    <button className="btn save" onClick={running ? clock.stop : clock.begin}>
      {running ? t({ en: 'Stop', ru: 'Стоп' }) : clock.over ? t({ en: 'Once more', ru: 'Ещё раз' }) : t({ en: 'Start', ru: 'Начать' })}
    </button>
  )
}
const DONE: L = { en: 'Done. Nice.', ru: 'Готово. Отлично.' }

const PHASES: L[] = [
  { en: 'Breathe in', ru: 'Вдох' }, { en: 'Hold', ru: 'Пауза' }, { en: 'Breathe out', ru: 'Выдох' }, { en: 'Hold', ru: 'Пауза' },
]
const COUNT = 4, ROUNDS = 4

/** `during`: how far it is, 0–1; null while nobody is breathing. */
export function Breath({ done, during }: { done: () => void; during?: (share: number | null) => void }) {
  const { t } = useI18n()
  const clock = useClock(COUNT * PHASES.length * ROUNDS, done)
  const running = clock.passed !== null && !clock.over
  const beat = Math.floor(clock.passed ?? 0)
  const phase = Math.floor(beat / COUNT) % PHASES.length
  const share = running ? beat / (COUNT * PHASES.length * ROUNDS) : null
  useEffect(() => during?.(share), [share]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="player">
      <div className="breath">
        <i className={running && phase < 2 ? 'big' : ''} />
        <p><b>{running ? t(PHASES[phase]) : clock.over ? t(DONE) : t({ en: 'Ready?', ru: 'Поехали?' })}</b>{running && <span>{COUNT - (beat % COUNT)}</span>}</p>
      </div>
      <p className="mono">{t({ en: 'Round', ru: 'Круг' })} {running ? Math.floor(beat / (COUNT * PHASES.length)) + 1 : clock.over ? ROUNDS : 1} / {ROUNDS}</p>
      <StartStop clock={clock} />
    </div>
  )
}

const SENSES: { n: number; text: L; color: string }[] = [
  { n: 5, color: 'var(--blue)', text: { en: 'things you can see', ru: 'вещей, которые ты видишь' } },
  { n: 4, color: 'var(--mint)', text: { en: 'things you can touch', ru: 'вещи, которых можно коснуться' } },
  { n: 3, color: 'var(--yellow)', text: { en: 'things you can hear', ru: 'звука, которые ты слышишь' } },
  { n: 2, color: 'var(--orange)', text: { en: 'things you can smell', ru: 'запаха, которые ты чувствуешь' } },
  { n: 1, color: 'var(--pink)', text: { en: 'thing you can taste', ru: 'вкус, который ты чувствуешь' } },
]
function Senses({ done }: Play) {
  const { t } = useI18n()
  const [found, setFound] = useState(0)
  let before = 0
  const step = SENSES.findIndex((s) => { if (found < before + s.n) return true; before += s.n; return false })
  const s = SENSES[step]
  const next = () => { setFound(found + 1); if (found === 14) done() }
  return (
    <div className="player">
      {s ? (
        <>
          <p className="big-line"><b>{s.n}</b> {t(s.text)}</p>
          <div className="senses">
            {Array.from({ length: s.n }, (_, i) => <i key={i} style={i < found - before ? { background: s.color } : undefined} />)}
          </div>
          <button className="btn save" onClick={next}>{t({ en: 'Noticed one', ru: 'Есть' })} ({found - before + 1}/{s.n})</button>
        </>
      ) : (
        <><p className="big-line">{t(DONE)}</p><button className="btn" onClick={() => setFound(0)}>{t({ en: 'Once more', ru: 'Ещё раз' })}</button></>
      )}
    </div>
  )
}

function Timer({ item, done }: Play) {
  const { t } = useI18n()
  const total = item.minutes * 60
  const clock = useClock(total, done)
  const left = Math.ceil(total - (clock.passed ?? 0))
  const share = (clock.passed ?? 0) / total
  return (
    <div className="player">
      <svg className="dial" viewBox="0 0 200 200" role="timer" aria-label={`${left} ${t({ en: 'seconds left', ru: 'секунд осталось' })}`}>
        <circle cx="100" cy="100" r="90" fill="#fff" stroke="#111" strokeWidth="3" />
        <circle cx="100" cy="100" r="44" fill="none" stroke="var(--orange)" strokeWidth="88" strokeDasharray={`${share * 2 * Math.PI * 44} 999`} transform="rotate(-90 100 100)" />
        <circle cx="100" cy="100" r="52" fill="#fff" stroke="#111" strokeWidth="3" />
        <text x="100" y="110" textAnchor="middle">{clock.over ? '✓' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</text>
      </svg>
      <StartStop clock={clock} />
    </div>
  )
}

const LEVELS = [2, 3, 4]
function Knight({ done }: Play) {
  const { t } = useI18n()
  const begin = () => { const at = 30; return { at, star: place(at, LEVELS[0]), best: LEVELS[0], moves: 0, round: 0, spare: 0 } }
  const [g, setG] = useState(begin)
  const over = g.round >= LEVELS.length
  const can = over ? [] : jumps(g.at)
  const go = (to: number) => {
    const moves = g.moves + 1
    if (to !== g.star) return setG({ ...g, at: to, moves })
    const round = g.round + 1
    const spare = g.spare + moves - g.best
    if (round >= LEVELS.length) { setG({ ...g, at: to, moves, round, spare }); return done() }
    const star = place(to, LEVELS[round])
    setG({ at: to, star, best: distances(star)[to], moves: 0, round, spare })
  }
  const name = (i: number) => 'abcdef'[i % SIZE] + (SIZE - Math.floor(i / SIZE))
  return (
    <div className="player">
      <div className="board" dir="ltr" role="group" aria-label={t({ en: 'Chess board', ru: 'Шахматная доска' })}>
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const dark = (i % SIZE + Math.floor(i / SIZE)) % 2 === 1
          const label = name(i) + (i === g.at ? `, ${t({ en: 'knight', ru: 'конь' })}` : i === g.star && !over ? `, ${t({ en: 'star', ru: 'звезда' })}` : '')
          return (
            <button key={i} className={dark ? 'dark' : ''} disabled={!can.includes(i)} aria-label={label} onClick={() => go(i)}>
              {i === g.at ? <svg viewBox="0 0 36 36" aria-hidden="true"><path d="M10 31h18c0-9 1-15-3-20-3-4-7-6-10-6l-1 3-7 9 3 4 4-2 3-1c0 4-6 6-7 13z" fill="var(--white)" stroke="#111" strokeWidth="2.4" strokeLinejoin="round" /><circle cx="17" cy="12" r="1.6" /></svg>
                : i === g.star && !over ? <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg('star', '#FF5FA2', 30) }} />
                : can.includes(i) ? <i /> : null}
            </button>
          )
        })}
      </div>
      <p aria-live="polite">
        {over
          ? g.spare ? t({ en: `Done, with ${g.spare} extra moves. Can you do it with none?`, ru: `Готово, лишних ходов: ${g.spare}. Получится без них?` }) : t({ en: 'Done in the fewest moves possible.', ru: 'Готово, и ни одного лишнего хода.' })
          : t({ en: `Star ${g.round + 1} of 3. Moves: ${g.moves}, possible in ${g.best}.`, ru: `Звезда ${g.round + 1} из 3. Ходов: ${g.moves}, можно за ${g.best}.` })}
      </p>
      <button className="btn" onClick={() => setG(begin())}>{t({ en: 'Start over', ru: 'Заново' })}</button>
    </div>
  )
}

function Steps(p: Play) {
  const { t } = useI18n()
  const steps = t(p.item.text).split('\n').filter((s) => s.trim())
  const [ticked, setTicked] = useState<number[]>([])
  return (
    <div className="player">
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={i}>
            <label><input type="checkbox" checked={ticked.includes(i)} onChange={() => {
              const next = ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i]
              setTicked(next)
              if (next.length === steps.length) p.done()
            }} />{s}</label>
          </li>
        ))}
      </ol>
      {p.item.minutes > 0 && <Timer {...p} />}
    </div>
  )
}

export const PLAYERS = { breath: Breath, senses: Senses, timer: Timer, knight: Knight, steps: Steps }
