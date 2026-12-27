import { useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { everyone, LEVELS, name, weigh, type Result, type Suspect } from './coins.ts'
import { Levels } from './Levels'

type Side = 'left' | 'right'
type State = {
  suspects: Suspect[]; left: number[]; right: number[]; side: Side
  log: { left: number[]; right: number[]; result: Result }[]
  /** How the scales stand; null = the coins on them have changed since. */
  tilt: Result | null
  naming: boolean; end: null | { right: boolean; fake: Suspect }
}
const begin = (level: number): State => ({ suspects: everyone(LEVELS[level]), left: [], right: [], side: 'left', log: [], tilt: null, naming: false, end: null })
const SIGN: Record<Result, string> = { left: '>', right: '<', even: '=' }

export default function CoinsGame() {
  const { t } = useI18n()
  const { award } = useProgress()
  const [level, setLevel] = useState(0)
  const [s, setS] = useState(() => begin(0))
  const { coins, weighings, light } = LEVELS[level]
  const go = (n: number) => { setLevel(n); setS(begin(n)) }
  const left = weighings - s.log.length, naming = !s.end && (s.naming || !left)

  const press = (coin: number) => {
    if (s.end) return
    if (naming) {
      const end = name(s.suspects, coin)
      setS({ ...s, end })
      if (end.right) award('logic', 'coins' + level)
      return
    }
    const off = { ...s, left: s.left.filter((c) => c !== coin), right: s.right.filter((c) => c !== coin), tilt: null }
    const on = s.left.includes(coin) || s.right.includes(coin)
    setS(on ? off : { ...off, [s.side]: [...s[s.side], coin].sort((a, b) => a - b) })
  }
  const ready = !naming && !s.end && s.tilt === null && s.left.length > 0 && s.left.length === s.right.length
  const put = () => {
    const { result, suspects } = weigh(s.suspects, s.left, s.right)
    setS({ ...s, suspects, tilt: result, log: [...s.log, { left: s.left, right: s.right, result }] })
  }

  const fake = s.end?.fake
  const what = fake && (light || !fake.heavy ? t({ en: 'lighter', ru: 'легче' }) : t({ en: 'heavier', ru: 'тяжелее' }))
  const said = s.end?.right ? t({ en: `Yes, it’s number ${fake!.coin}. No luck involved.`, ru: `Да, это номер ${fake!.coin}. И везение ни при чём.` })
    : s.end ? t({ en: `It could still be number ${fake!.coin}, and it is: it’s ${what}.`, ru: `Ещё оставался номер ${fake!.coin}, и это он: он ${what}.` })
    : naming ? t({ en: 'Which coin is fake? Press it.', ru: 'Какая монета фальшивая? Нажми на неё.' })
    : s.tilt === 'even' ? t({ en: 'They weigh the same.', ru: 'Весы в равновесии.' })
    : s.tilt === 'left' ? t({ en: 'The left side is heavier.', ru: 'Левая чаша тяжелее.' })
    : s.tilt ? t({ en: 'The right side is heavier.', ru: 'Правая чаша тяжелее.' })
    : s.left.length !== s.right.length ? t({ en: 'Put the same number of coins on both sides.', ru: 'Положи на обе чаши поровну монет.' })
    : s.left.length ? t({ en: 'Ready to weigh.', ru: 'Можно взвешивать.' })
    : t({ en: 'Choose a side, then press coins to put them there.', ru: 'Выбери чашу и нажимай на монеты, чтобы положить их туда.' })

  const coin = (c: number) => (
    <button key={c} className={'coin' + (fake?.coin === c ? ' fake' : '')} disabled={!!s.end} onClick={() => press(c)} aria-label={t({ en: `Coin ${c}`, ru: `Монета ${c}` })}>{c}</button>
  )
  const SIDES: [Side, string, string][] = [['left', t({ en: 'Left', ru: 'Левая' }), t({ en: 'Left side', ru: 'Левая чаша' })], ['right', t({ en: 'Right', ru: 'Правая' }), t({ en: 'Right side', ru: 'Правая чаша' })]]
  return (
    <div className="box puzzle">
      <Levels count={LEVELS.length} at={level} go={go} />
      <p>{light
        ? t({ en: `${coins} coins look the same, but one is fake and lighter than the rest. Find it in ${weighings} weighings.`, ru: `${coins} монет на вид одинаковы, но одна фальшивая и легче остальных. Найди её за ${weighings} взвешивания.` })
        : t({ en: `${coins} coins, one is fake, and nobody knows whether it is lighter or heavier. Find it in ${weighings} weighings.`, ru: `${coins} монет, одна фальшивая, и неизвестно, легче она или тяжелее. Найди её за ${weighings} взвешивания.` })}</p>
      <div className={'scales ' + (s.tilt ?? 'even')} dir="ltr">
        <i className="beam" aria-hidden="true" /><i className="post" aria-hidden="true" />
        {SIDES.map(([side, short, label]) => (
          <div key={side} className={'pan ' + side}>
            <div role="group" aria-label={label}>{s[side].map(coin)}</div>
            <button className="btn" aria-pressed={s.side === side} disabled={naming || !!s.end} aria-label={label} onClick={() => setS({ ...s, side })}>{short}</button>
          </div>
        ))}
      </div>
      <div className="coins" dir="ltr">{Array.from({ length: coins }, (_, i) => i + 1).filter((c) => !s.left.includes(c) && !s.right.includes(c)).map(coin)}</div>
      <p role="status">{said}</p>
      {s.log.length > 0 && <ol className="mono" dir="ltr">{s.log.map((x, i) => <li key={i}>{x.left.join(' ')} <b>{SIGN[x.result]}</b> {x.right.join(' ')}</li>)}</ol>}
      <div className="toolbar">
        {!naming && !s.end && <button className="btn save" disabled={!ready} onClick={put}>{t({ en: 'Weigh', ru: 'Взвесить' })} ({t({ en: `${left} left`, ru: `осталось ${left}` })})</button>}
        {!naming && !s.end && <button className="btn" onClick={() => setS({ ...s, left: [], right: [], tilt: null })} disabled={!s.left.length && !s.right.length}>{t({ en: 'Clear the scales', ru: 'Освободить весы' })}</button>}
        {!naming && !s.end && s.log.length > 0 && <button className="btn" onClick={() => setS({ ...s, naming: true })}>{t({ en: 'I know which one', ru: 'Я знаю какая' })}</button>}
        {(s.end || s.log.length > 0) && <button className={'btn' + (s.end ? ' save' : '')} onClick={() => go(level)}>{t({ en: 'Start over', ru: 'Заново' })}</button>}
        {s.end?.right && level + 1 < LEVELS.length && <button className="btn" onClick={() => go(level + 1)}>{t({ en: 'A harder one', ru: 'Посложнее' })}</button>}
      </div>
      <details key={level}>
        <summary>{t({ en: 'How is it done?', ru: 'Как это решить?' })}</summary>
        <p>{light
          ? t({ en: 'Make three piles of three and weigh two of them. The fake is in the lighter pile, or in the third one if they weigh the same. Then do the same with the three coins of that pile.', ru: 'Разложи монеты на три кучки по три и взвесь две из них. Фальшивая в той, что легче, а если весы в равновесии, то в третьей. Потом сделай то же с тремя монетами из этой кучки.' })
          : t({ en: 'Begin with four against four. If they weigh the same, the fake is among the other four: weigh three of them against three real ones. If not, move some coins to the other side and take some off, so that each of the three answers leaves at most three possibilities.', ru: 'Начни с четырёх против четырёх. Если равны, фальшивая среди остальных четырёх: взвесь три из них против трёх настоящих. Если нет, часть монет переложи на другую чашу, а часть сними, чтобы при любом из трёх ответов осталось не больше трёх вариантов.' })}</p>
      </details>
    </div>
  )
}
