import { useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { count, deal, SIGNS, solve, TARGET, type Sign } from './four.ts'

type Card = { id: number; value: number }
const lay = (numbers: number[]): Card[] => numbers.map((value, id) => ({ id, value }))

export default function FourGame() {
  const { t } = useI18n()
  const { award } = useProgress()
  const [round, setRound] = useState(() => load('four', 0))
  const [numbers, setNumbers] = useState(() => deal(round))
  /** Every state of the cards since the deal; the last one is on the table. */
  const [past, setPast] = useState(() => [lay(numbers)])
  const [picked, setPicked] = useState<number | null>(null)
  const [sign, setSign] = useState<Sign | null>(null)
  const [uneven, setUneven] = useState('')
  const [shown, setShown] = useState(false)
  const cards = past[past.length - 1], last = cards.length === 1 ? cards[0].value : null, won = last === TARGET

  const calm = () => { setPicked(null); setSign(null); setUneven('') }
  const press = (c: Card) => {
    setUneven('')
    if (picked === null || !sign) return setPicked(c.id === picked ? null : c.id)
    if (c.id === picked) return setSign(null)
    const a = cards.find((x) => x.id === picked)!, value = count(a.value, sign, c.value)
    if (value === null) return setUneven(`${a.value} ÷ ${c.value}`)
    // the result stays where the second number was, ready for the next sign
    const next = cards.filter((x) => x !== a).map((x) => (x === c ? { id: c.id, value } : x))
    setPast([...past, next])
    setSign(null)
    setPicked(next.length > 1 ? c.id : null)
    if (next.length === 1 && value === TARGET && !shown) award('math', [...numbers].sort().join(' '))
  }
  const go = () => {
    const n = round + 1, four = deal(n)
    setRound(n); save('four', n); setNumbers(four); setPast([lay(four)]); setShown(false); calm()
  }
  const said = won ? t({ en: '24! That’s it.', ru: '24! Получилось.' })
    : uneven ? t({ en: `${uneven} doesn’t come out whole. Try another way.`, ru: `${uneven} нацело не делится. Попробуй иначе.` })
    : last !== null ? t({ en: `That’s ${last}, not 24. Take a step back and try again.`, ru: `Вышло ${last}, а нужно 24. Вернись на шаг и попробуй ещё.` })
    : picked === null ? t({ en: 'Pick a number.', ru: 'Выбери число.' })
    : !sign ? t({ en: 'Now a sign.', ru: 'Теперь знак.' }) : t({ en: 'And another number.', ru: 'И ещё одно число.' })

  return (
    <div className="box sums">
      <div className="numbers" dir="ltr">
        {cards.map((c) => <button key={c.id} aria-pressed={c.id === picked} className={won ? 'done' : ''} disabled={last !== null} onClick={() => press(c)}>{c.value}</button>)}
      </div>
      <div className="signs" dir="ltr">
        {SIGNS.map((s) => <button key={s} aria-pressed={s === sign} disabled={picked === null} onClick={() => { setSign(s === sign ? null : s); setUneven('') }}>{s}</button>)}
      </div>
      <p role="status">{said}</p>
      {shown && <p className="mono" dir="ltr">{solve(numbers)} = {TARGET}</p>}
      <div className="toolbar">
        <button className="btn" disabled={past.length === 1 || won} onClick={() => { setPast(past.slice(0, -1)); calm() }}>{t({ en: 'Step back', ru: 'Шаг назад' })}</button>
        {!won && !shown && <button className="btn" onClick={() => setShown(true)}>{t({ en: 'Show an answer', ru: 'Показать ответ' })}</button>}
        <button className={'btn' + (won ? ' save' : '')} onClick={go}>{t({ en: 'Other numbers', ru: 'Другие числа' })}</button>
      </div>
    </div>
  )
}
