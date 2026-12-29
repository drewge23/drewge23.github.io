import { useEffect, useState } from 'react'
import type { Exercise } from '../../content/site'
import { useI18n } from '../../core/i18n'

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
      {running ? t({ en: 'Stop', ru: 'Стоп', he: 'עצירה', fr: 'Stop' }) : clock.over ? t({ en: 'Once more', ru: 'Ещё раз', he: 'עוד פעם', fr: 'Encore une fois' }) : t({ en: 'Start', ru: 'Начать', he: 'התחלה', fr: 'Commencer' })}
    </button>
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
      <svg className="dial" viewBox="0 0 200 200" role="timer" aria-label={`${left} ${t({ en: 'seconds left', ru: 'секунд осталось', he: 'שניות נותרו', fr: 'secondes restantes' })}`}>
        <circle cx="100" cy="100" r="90" fill="#fff" stroke="#111" strokeWidth="3" />
        <circle cx="100" cy="100" r="44" fill="none" stroke="var(--orange)" strokeWidth="88" strokeDasharray={`${share * 2 * Math.PI * 44} 999`} transform="rotate(-90 100 100)" />
        <circle cx="100" cy="100" r="52" fill="#fff" stroke="#111" strokeWidth="3" />
        <text x="100" y="110" textAnchor="middle">{clock.over ? '✓' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</text>
      </svg>
      <StartStop clock={clock} />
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

export const PLAYERS = { timer: Timer, steps: Steps }
