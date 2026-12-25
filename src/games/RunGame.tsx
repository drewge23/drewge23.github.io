import { useCallback, useMemo, useState } from 'react'
import { useI18n } from '../core/i18n'
import { TOUCH, useMedia } from '../core/media'
import { useProgress } from '../core/progress'
import { Arcade } from './Arcade'
import { run, type Stop } from './run.ts'

export type Card = Stop & { kind: string; place: string; text: string }

const PAD = [
  { key: 'ArrowLeft', sign: '←', label: { en: 'Left', ru: 'Влево' } },
  { key: 'ArrowRight', sign: '→', label: { en: 'Right', ru: 'Вправо' } },
  { key: 'Space', sign: '↑', label: { en: 'Jump', ru: 'Прыжок' } },
]

/** `cards`: the dated part of the timeline, oldest first. */
export default function Run({ cards }: { cards: Card[] }) {
  const { t } = useI18n()
  const { award } = useProgress()
  const touch = useMedia(TOUCH)
  const [at, setAt] = useState<number | null>(null)
  const key = JSON.stringify(cards)
  const stops = useMemo(() => JSON.parse(key) as Card[], [key])
  const now = t({ en: 'now', ru: 'сейчас' })
  const create = useCallback((w: number, h: number) => { setAt(null); return run(w, h, stops, setAt, now) }, [stops, now])
  const card = at === null ? null : stops[at]
  return (
    <>
      <Arcade
        label={t({ en: 'Run through the timeline', ru: 'Пробежка по ленте' })} height={330} create={create}
        hint={<p>{touch
          ? t({ en: 'Run and jump with the buttons below. Every platform is a piece of my life.', ru: 'Беги и прыгай кнопками внизу. Каждая площадка — кусочек моей жизни.' })
          : t({ en: 'Run with the arrow keys, jump with space. Every platform is a piece of my life.', ru: 'Беги стрелками, прыгай пробелом. Каждая площадка — кусочек моей жизни.' })}</p>}
        pad={PAD.map((b) => ({ ...b, label: t(b.label) }))}
        onOver={() => award('run')}
        result={(g) => (
          <p>
            <b>{t({ en: 'You are up to date.', ru: 'Теперь ты в курсе.' })}</b><br />
            {t({ en: `${Math.round(g.time)} seconds, coffee ${g.cups} of ${g.all}, falls: ${g.falls}`, ru: `Секунд: ${Math.round(g.time)}, кофе: ${g.cups} из ${g.all}, падений: ${g.falls}` })}
          </p>
        )}
      />
      <div className="run-card" aria-live="polite">
        {card && (
          <div key={at}>
            <span className="tag" style={{ background: card.color }}>{card.kind}</span>
            <h3 className="name">{card.title}</h3>
            <p>{[card.years, card.place].filter(Boolean).join(' · ')}</p>
            {card.text && <p className="prose">{card.text}</p>}
          </div>
        )}
      </div>
    </>
  )
}
