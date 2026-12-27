import { useMemo, useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { fewest, LEVELS, pour, reached, set } from './jugs.ts'
import { Levels } from './Levels'

export default function JugsGame() {
  const { t } = useI18n()
  const { award } = useProgress()
  const [at, setAt] = useState(0)
  const level = LEVELS[at], { sizes, tap, goal } = level
  /** Every state since the start; the last one is on the table. */
  const [past, setPast] = useState([level.start])
  const [picked, setPicked] = useState<number | null>(null)
  const water = past[past.length - 1], moves = past.length - 1, won = reached(level, water)
  const best = useMemo(() => fewest(level), [level])

  const go = (n: number) => { setAt(n); setPast([LEVELS[n].start]); setPicked(null) }
  const move = (next: number[]) => {
    setPicked(null)
    if (String(next) === String(water)) return
    setPast([...past, next])
    if (reached(level, next)) award('logic', 'jugs' + at)
  }
  const press = (i: number) => (picked === null ? water[i] > 0 && setPicked(i) : picked === i ? setPicked(null) : move(pour(sizes, water, picked, i)))

  const said = won
    ? moves === best ? t({ en: `Done in ${moves} moves. It can’t be done in fewer.`, ru: `Готово, ходов: ${moves}. Быстрее нельзя.` }) : t({ en: `Done in ${moves} moves. It can be done in ${best}.`, ru: `Готово, ходов: ${moves}. Можно за ${best}.` })
    : picked !== null ? t({ en: 'Now press the jug to pour into.', ru: 'Теперь нажми на кувшин, в который перелить.' })
    : water.some(Boolean) ? t({ en: `Press the jug to pour from. Moves: ${moves}`, ru: `Нажми на кувшин, из которого перелить. Ходов: ${moves}` })
    : t({ en: 'Fill a jug to begin.', ru: 'Для начала наполни кувшин.' })
  return (
    <div className="box puzzle">
      <Levels count={LEVELS.length} at={at} go={go} />
      <p>{typeof goal === 'number'
        ? t({ en: `There are jugs for ${sizes.join(' and ')} litres, and a tap. Measure out exactly ${goal} litres.`, ru: `Есть кувшины на ${sizes.join(' и ')} л и кран. Отмерь ровно ${goal} л.` })
        : t({ en: `Share ${sizes[0]} litres equally: ${goal[0]} in the first jug and ${goal[1]} in the second. No tap this time.`, ru: `Раздели ${sizes[0]} л поровну: ${goal[0]} л в первом кувшине и ${goal[1]} л во втором. Крана на этот раз нет.` })}</p>
      <div className="jugs" dir="ltr">
        {sizes.map((size, i) => (
          <div key={i}>
            <button className="jug" style={{ height: 40 + size * 17 }} aria-pressed={i === picked} disabled={won} onClick={() => press(i)}
              aria-label={t({ en: `Jug for ${size} litres, now ${water[i]}`, ru: `Кувшин на ${size} л, сейчас ${water[i]}` })}>
              <i style={{ height: `${(water[i] / size) * 100}%` }} /><b>{water[i]}</b>
            </button>
            <span>{size} {t({ en: 'litres', ru: 'л' })}</span>
            {tap && <button className="btn" disabled={won || water[i] === size} onClick={() => move(set(water, i, size))}>{t({ en: 'Fill', ru: 'Налить' })}</button>}
            {tap && <button className="btn" disabled={won || !water[i]} onClick={() => move(set(water, i, 0))}>{t({ en: 'Empty', ru: 'Вылить' })}</button>}
          </div>
        ))}
      </div>
      <p role="status">{said}</p>
      <div className="toolbar">
        <button className="btn" disabled={!moves || won} onClick={() => { setPast(past.slice(0, -1)); setPicked(null) }}>{t({ en: 'Step back', ru: 'Шаг назад' })}</button>
        <button className="btn" disabled={!moves} onClick={() => go(at)}>{t({ en: 'Start over', ru: 'Заново' })}</button>
        {won && at + 1 < LEVELS.length && <button className="btn save" onClick={() => go(at + 1)}>{t({ en: 'Next one', ru: 'Дальше' })}</button>}
      </div>
    </div>
  )
}
