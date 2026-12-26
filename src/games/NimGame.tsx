import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../core/i18n'
import { load, save } from '../core/storage'
import { anyTake, best, over, START, take, type Take } from './nim.ts'

/** Until the first defeat the site is careless this often. */
const CARELESS = 0.45

export default function NimGame() {
  const { t } = useI18n()
  const [rows, setRows] = useState(START)
  const [mark, setMark] = useState<Take | null>(null)
  const [mine, setMine] = useState(false)
  const [told, setTold] = useState<Take | null>(null)
  const [winner, setWinner] = useState<'you' | 'site' | null>(null)
  const [beaten, setBeaten] = useState(() => load('nim', false))
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const again = () => { clearTimeout(timer.current); setRows(START); setMark(null); setMine(false); setTold(null); setWinner(null) }
  const go = () => {
    if (!mark || mine) return
    const left = take(rows, mark)
    setRows(left); setMark(null); setTold(null)
    if (over(left)) { setWinner('you'); setBeaten(true); save('nim', true); return }
    setMine(true)
    timer.current = window.setTimeout(() => {
      const answer = !beaten && Math.random() < CARELESS ? anyTake(left) : best(left), rest = take(left, answer)
      setRows(rest); setTold(answer); setMine(false)
      if (over(rest)) setWinner('site')
    }, 900)
  }
  const said = winner === 'you' ? t({ en: 'The last stone is yours. You win!', ru: 'Последний камень твой. Победа!' })
    : winner === 'site' ? t({ en: 'I took the last one. Another round?', ru: 'Последний камень у меня. Ещё раз?' })
    : mine ? t({ en: 'Let me think…', ru: 'Дай подумать…' })
    : told ? t({ en: `I took ${told.n} from row ${told.row + 1}. Your turn.`, ru: `Я беру ${told.n} из ряда ${told.row + 1}. Твой ход.` })
    : t({ en: 'You go first. Press a stone: it goes, with all the stones after it.', ru: 'Первый ход твой. Нажми на камень: уйдёт он и все, что за ним.' })

  return (
    <div className="box sums">
      <div className="heaps" dir="ltr">
        {START.map((full, row) => (
          <div key={row}>
            <span className="mono">{row + 1}</span>
            {Array.from({ length: full }, (_, i) => {
              const gone = i >= rows[row], on = mark?.row === row && i >= rows[row] - mark.n && !gone, n = rows[row] - i
              return (
                <button
                  key={i} className={gone ? 'gone' : ''} disabled={gone || mine || !!winner} aria-pressed={on}
                  aria-label={t({ en: `Row ${row + 1}: take ${n}`, ru: `Ряд ${row + 1}: взять ${n}` })}
                  onClick={() => setMark(on && mark!.n === n ? null : { row, n })}
                />
              )
            })}
          </div>
        ))}
      </div>
      <p role="status">{said}</p>
      <div className="toolbar">
        {winner
          ? <button className="btn save" onClick={again}>{t({ en: 'Once more', ru: 'Ещё раз' })}</button>
          : <button className="btn save" disabled={!mark || mine} onClick={go}>{t({ en: 'Take', ru: 'Взять' })}{mark && ` ${mark.n}`}</button>}
        {!winner && <button className="btn" onClick={again}>{t({ en: 'Start over', ru: 'Заново' })}</button>}
      </div>
      <details>
        <summary>{t({ en: 'What’s the trick?', ru: 'В чём секрет?' })}</summary>
        <p>{t({
          en: 'Split every row into fours, twos and ones: 5 is 4 + 1, 3 is 2 + 1. If after your move each of these comes an even number of times over all the rows, you can’t lose. From 3, 4, 5 that means taking 2 from the first row. Once you’ve beaten me, I stop making mistakes.',
          ru: 'Разложи каждый ряд на четвёрки, двойки и единицы: 5 это 4 + 1, 3 это 2 + 1. Если после твоего хода и четвёрок, и двоек, и единиц во всех рядах вместе чётное число, проиграть нельзя. Из 3, 4, 5 для этого надо взять 2 из первого ряда. После твоей первой победы ошибаться перестану.',
        })}</p>
      </details>
    </div>
  )
}
