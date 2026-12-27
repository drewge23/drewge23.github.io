import { useEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../core/content'
import { useI18n, type L } from '../core/i18n'
import { TOUCH, useMedia } from '../core/media'
import { useProgress } from '../core/progress'
import { toBooking } from '../ui/BookLink'
import { advance, attacks, begin, busy, canPlace, COST, HEARTS, N, place, spare, WAVES, type Battle, type Kind } from './defense.ts'
import { boardKeys, PieceArt } from './pieces'

const KINDS: { id: Kind; name: L }[] = [
  { id: 'pawn', name: { en: 'Pawn', ru: 'Пешка' } }, { id: 'knight', name: { en: 'Knight', ru: 'Конь' } },
  { id: 'bishop', name: { en: 'Bishop', ru: 'Слон' } }, { id: 'rook', name: { en: 'Rook', ru: 'Ладья' } }, { id: 'queen', name: { en: 'Queen', ru: 'Ферзь' } },
]
const BEAT = 1150
const square = (i: number) => 'abcdefgh'[i % N] + (N - Math.floor(i / N))
const spot = (i: number) => ({ left: `${((i % N) * 100) / N}%`, top: `${(Math.floor(i / N) * 100) / N}%` })

export default function Defense() {
  const { t } = useI18n()
  const { award } = useProgress()
  const { booking } = useContent()
  const touch = useMedia(TOUCH)
  const [b, setB] = useState<Battle>(() => begin())
  const [status, setStatus] = useState<'ready' | 'on' | 'paused'>('ready')
  const [kind, setKind] = useState<Kind>('knight')
  /** The square under the pointer or with the focus. */
  const [here, setHere] = useState<number | null>(null)
  const [tab, setTab] = useState(52)
  const box = useRef<HTMLDivElement>(null)
  const on = status === 'on' && !b.over

  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setB(advance), BEAT)
    const wait = () => setStatus('paused')
    const hide = () => document.hidden && wait()
    const watch = new IntersectionObserver(([e]) => !e.isIntersecting && wait())
    watch.observe(box.current!)
    document.addEventListener('visibilitychange', hide)
    return () => { clearInterval(id); watch.disconnect(); document.removeEventListener('visibilitychange', hide) }
  }, [on])
  useEffect(() => { if (b.over === 'won') award('defense') }, [b.over, award])

  const mine = here === null ? undefined : b.pieces.find((p) => p.at === here)
  const theirs = here === null ? undefined : b.foes.find((f) => f.at === here)
  const seen = useMemo(() => {
    if (theirs) return new Set(attacks(theirs.kind, theirs.at, busy(b), true))
    if (here === null || !on || (!mine && !canPlace({ ...b, points: 99 }, kind, here))) return new Set<number>()
    return new Set(attacks(mine?.kind ?? kind, here, busy(b)))
  }, [b, here, mine, theirs, kind, on])
  const name = (k: Kind) => t(KINDS.find((x) => x.id === k)!.name)
  const taken = <>{t({ en: `Pieces taken: ${b.taken}`, ru: `Взято фигур: ${b.taken}` })}</>
  const start = () => { if (b.over) setB(begin()); setStatus('on') }

  return (
    <div className="defense" ref={box}>
      <div className="playfield">
        <div className="board eight" dir="ltr" role="group" aria-label={t({ en: 'Chess board', ru: 'Шахматная доска' })} onPointerLeave={() => setHere(null)}
          onKeyDown={boardKeys(tab, setTab)}>
          {Array.from({ length: N * N }, (_, i) => {
            const piece = b.pieces.find((p) => p.at === i), foe = b.foes.find((f) => f.at === i)
            const what = piece ? `, ${name(piece.kind)}` : foe ? `, ${t({ en: `black ${name(foe.kind).toLowerCase()}`, ru: `чужая фигура: ${name(foe.kind).toLowerCase()}` })}` : ''
            return (
              <button
                key={i} tabIndex={i === tab ? 0 : -1} aria-label={square(i) + what}
                className={((i % N + Math.floor(i / N)) % 2 ? 'dark' : '') + (seen.has(i) ? ' seen' : '') + (on && canPlace(b, kind, i) ? '' : ' closed')}
                onPointerEnter={() => setHere(i)} onFocus={() => { setHere(i); setTab(i) }}
                onClick={() => on && setB(place(b, kind, i))}
              />
            )
          })}
        </div>
        <div className="men" dir="ltr" aria-hidden="true">
          {b.pieces.map((p) => <span key={'p' + p.id} className={p.rest ? 'rest' : ''} style={spot(p.at)}><PieceArt kind={p.kind} /></span>)}
          {b.foes.map((f) => <span key={'f' + f.id} className={f.rest ? 'foe rest' : 'foe'} style={spot(f.at)}><PieceArt kind={f.kind} dark /></span>)}
          {b.hits.map((i, n) => <i key={`${b.beat} ${n}`} style={spot(i)} />)}
        </div>
        {!on && (
          <div className="cover">
            <div role="status">
              {b.over === 'won' ? <p><b>{t({ en: 'The board is yours.', ru: 'Доска за тобой.' })}</b><br />{taken}</p>
                : b.over ? <p><b>{t({ en: 'They got through.', ru: 'Они прошли.' })}</b><br />{taken}</p>
                : status === 'paused' ? <p>{t({ en: 'Paused', ru: 'Пауза' })}</p>
                : <p>{t({ en: 'Don’t let Black reach your side. Buy pieces and put them on the board: each one takes what it attacks.', ru: 'Не пусти чёрных на свой край. Покупай фигуры и ставь на доску: каждая бьёт то, что у неё под боем.' })}</p>}
            </div>
            <button className="btn save" onClick={start}>{b.over ? t({ en: 'Once more', ru: 'Ещё раз' }) : status === 'paused' ? t({ en: 'Go on', ru: 'Дальше' }) : t({ en: 'Start', ru: 'Начать' })}</button>
            {b.over && booking && <a className="btn" href="/#booking" onClick={toBooking}>{t({ en: 'Learn it with me', ru: 'Научиться со мной' })}</a>}
          </div>
        )}
      </div>
      <div className="shop">
        <p className="score">
          <span aria-label={t({ en: `Hearts: ${b.hearts} of ${HEARTS}`, ru: `Жизни: ${b.hearts} из ${HEARTS}` })}>{'♥'.repeat(b.hearts)}<s>{'♥'.repeat(HEARTS - b.hearts)}</s></span>
          <span>{t({ en: 'Wave', ru: 'Волна' })} {b.wave}/{WAVES}</span>
          <b>{t({ en: 'Points:', ru: 'Очки:' })} {b.points}</b>
        </p>
        <div className="kit" role="group" aria-label={t({ en: 'Pieces and their price', ru: 'Фигуры и цены' })}>
          {KINDS.map((k) => (
            <button key={k.id} aria-pressed={kind === k.id} className={b.points < COST[k.id] || !spare(b, k.id) ? 'dear' : ''} onClick={() => setKind(k.id)}>
              <PieceArt kind={k.id} /><span>{t(k.name)}</span><b>{COST[k.id]}</b><small>{t({ en: `${spare(b, k.id)} left`, ru: `ещё ${spare(b, k.id)}` })}</small>
            </button>
          ))}
        </div>
        <p className="hint">{t({
          en: 'You have one chess set. What you take brings points: a rook 2, a queen 3, anything else 1. Pawns hit back diagonally and stop when a piece is right in front of them. From wave 4 bigger pieces come: they take whatever is within three squares, then rest. ',
          ru: 'У тебя один набор фигур. За взятое дают очки: за ладью 2, за ферзя 3, за остальных по одному. Пешки бьют в ответ по диагонали и останавливаются, если фигура стоит прямо перед ними. С четвёртой волны идут и другие фигуры: они бьют всё в пределах трёх клеток, а потом отдыхают. ',
        })}{touch
          ? t({ en: 'Press any piece to see what it attacks.', ru: 'Нажми на любую фигуру, чтобы увидеть, что она бьёт.' })
          : t({ en: 'Hold the pointer over a square or a piece to see what is attacked from there.', ru: 'Наведи на клетку или фигуру, чтобы увидеть, что оттуда под боем.' })}</p>
        {on && <button className="btn start" onClick={() => setStatus('paused')}>{t({ en: 'Pause', ru: 'Пауза' })}</button>}
      </div>
    </div>
  )
}
