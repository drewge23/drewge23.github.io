import { useEffect, useRef, useState } from 'react'
import { useContent } from '../core/content'
import { useI18n, type L } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { Pencil } from '../ui/bits'
import { useEditor } from '../ui/Editor'
import { useOwner } from '../ui/entries'
import { answer, isMate, isPuzzle, mates, moves, play, PRACTICE, readFen, readList, squareName, type Move } from './chess.ts'
import type { Kind } from './defense.ts'
import { boardKeys, PieceArt } from './pieces'

const NAMES: Record<string, { kind: Kind | 'king'; name: L }> = {
  p: { kind: 'pawn', name: { en: 'pawn', ru: 'пешка' } }, n: { kind: 'knight', name: { en: 'knight', ru: 'конь' } },
  b: { kind: 'bishop', name: { en: 'bishop', ru: 'слон' } }, r: { kind: 'rook', name: { en: 'rook', ru: 'ладья' } },
  q: { kind: 'queen', name: { en: 'queen', ru: 'ферзь' } }, k: { kind: 'king', name: { en: 'king', ru: 'король' } },
}
/** Practice positions fill up the list until there are this many. */
const ENOUGH = 6

export default function MateGame() {
  const { t } = useI18n()
  const { award } = useProgress()
  const { text, update } = useContent()
  const edit = useEditor()
  const owner = useOwner()
  const mine = readList(text('mate.positions')).filter(isPuzzle).map((p) => ({ ...p, own: true }))
  const all = [...mine, ...PRACTICE.filter((f) => !mine.some((m) => m.fen === f)).slice(0, Math.max(0, ENOUGH - mine.length)).map((fen) => ({ fen, note: '', own: false }))]

  const [solved, setSolved] = useState<string[]>(() => load('mates', []))
  const [fen, setFen] = useState(() => all.find((p) => !solved.includes(p.fen))?.fen ?? all[0].fen)
  const at = Math.max(0, all.findIndex((p) => p.fen === fen))
  const puzzle = all[at], start = readFen(puzzle.fen)!

  const [picked, setPicked] = useState<number | null>(null)
  const [move, setMove] = useState<Move | null>(null)
  /** A pawn on the last row waits to be told what to become. */
  const [asking, setAsking] = useState<Move | null>(null)
  const [hint, setHint] = useState(false)
  const [tab, setTab] = useState(36)
  const timer = useRef(0)

  const clear = () => { clearTimeout(timer.current); setPicked(null); setMove(null); setAsking(null); setHint(false) }
  const open = (n: number) => { clear(); setFen(all[(n + all.length) % all.length].fen) }
  useEffect(() => () => clearTimeout(timer.current), [])

  const after = move && play(start, move)
  const won = !!after && isMate(after)
  const reply = after && !won ? answer(after) : null
  const done = solved.includes(puzzle.fen)
  const board = (after ?? start).board
  const can = picked === null || move ? [] : moves(start).filter((m) => m.from === picked)
  // whoever moves sits at the bottom
  const turn = (i: number) => (start.white ? i : 63 - i)

  const go = (m: Move) => {
    setMove(m)
    setPicked(null)
    setAsking(null)
    if (!isMate(play(start, m))) return void (timer.current = window.setTimeout(() => setMove(null), 2600))
    award('mate', puzzle.fen)
    const next = [...new Set([...solved, puzzle.fen])]
    setSolved(next)
    save('mates', next)
  }
  const press = (i: number) => {
    if (won || asking) return
    if (move) { clearTimeout(timer.current); setMove(null) }
    const own = start.board[i] && start.board[i]! < 'a' === start.white
    if (own) return setPicked(i === picked && !move ? null : i)
    const to = can.filter((m) => m.to === i)
    if (to.length > 1) setAsking(to[0])
    else if (to.length) go(to[0])
    else setPicked(null)
  }

  const openList = () =>
    edit({
      title: { en: 'Positions from my games', ru: 'Позиции из моих партий' },
      values: { list: text('mate.positions') },
      fields: () => [{
        key: 'list', type: 'area', rows: 9, label: { en: 'One position per line', ru: 'По одной позиции на строке' },
        hint: {
          en: 'On Chess.com open a game, go to the moment before the mating move, press Share and copy the FEN. After it you can add | and a few words. Visitors see these.',
          ru: 'На Chess.com открой партию, встань на момент перед матующим ходом, нажми Share и скопируй FEN. После него можно добавить | и пару слов. Это видят гости.',
        },
      }],
      check: (v) => {
        const bad = readList(v.list).findIndex((p) => !isPuzzle(p)) + 1
        if (!bad) return null
        return readFen(readList(v.list)[bad - 1].fen)
          ? { en: `Position ${bad} has no mate in one.`, ru: `В позиции ${bad} нет мата в один ход.` }
          : { en: `Line ${bad} is not a position in FEN.`, ru: `Строка ${bad} не похожа на позицию в FEN.` }
      },
      onSave: (v) => { clear(); update((c) => ({ texts: { ...c.texts, 'mate.positions': { en: v.list.trim(), ru: v.list.trim() } } })) },
    })

  const said = won ? t({ en: 'Mate.', ru: 'Мат.' })
    : reply ? {
      quiet: t({ en: 'That isn’t even check.', ru: 'Тут даже нет шаха.' }),
      stalemate: t({ en: 'Stalemate: no check, and nowhere to go. A draw.', ru: 'Пат: шаха нет, а ходить некуда. Ничья.' }),
      runs: t({ en: `Not mate: the king goes to ${reply.at}.`, ru: `Не мат: король уходит на ${reply.at}.` }),
      takes: t({ en: `Not mate: your piece gets taken on ${reply.at}.`, ru: `Не мат: фигуру съедают на ${reply.at}.` }),
      blocks: t({ en: `Not mate: a piece steps in on ${reply.at}.`, ru: `Не мат: шах закрывают на ${reply.at}.` }),
    }[reply.why]
    : asking ? t({ en: 'What does the pawn become?', ru: 'Кем станет пешка?' })
    : start.white ? t({ en: 'White to move. Mate in one.', ru: 'Ход белых. Мат в один ход.' }) : t({ en: 'Black to move. Mate in one.', ru: 'Ход чёрных. Мат в один ход.' })

  return (
    <div className="defense">
      <div className="playfield">
        <div className="board eight" dir="ltr" role="group" aria-label={t({ en: 'Chess board', ru: 'Шахматная доска' })} onKeyDown={boardKeys(tab, setTab)}>
          {Array.from({ length: 64 }, (_, n) => {
            const i = turn(n), p = board[i]
            const target = can.some((m) => m.to === i), mover = hint && !move && mates(start).some((m) => m.from === i)
            return (
              <button
                key={n} tabIndex={n === tab ? 0 : -1} onFocus={() => setTab(n)} onClick={() => press(i)}
                aria-label={squareName(i) + (p ? `, ${p < 'a' ? t({ en: 'white', ru: 'белые' }) : t({ en: 'black', ru: 'чёрные' })}: ${t(NAMES[p.toLowerCase()].name)}` : '')}
                aria-pressed={i === picked || undefined}
                className={[(n % 8 + (n >> 3)) % 2 ? 'dark' : '', target ? 'seen' : '', i === picked || mover || (move && (i === move.from || i === move.to)) ? 'lit' : '', target || (p && p < 'a' === start.white && !won) ? '' : 'closed'].join(' ')}
              />
            )
          })}
        </div>
        <div className="men glide" dir="ltr" aria-hidden="true">
          {board.flatMap((p, i) => {
            if (!p) return []
            // the same element travels, so that the move can be seen
            const id = move?.to === i ? move.from : i, n = turn(i)
            return [<span key={`${puzzle.fen} ${id}`} style={{ left: `${(n % 8) * 12.5}%`, top: `${(n >> 3) * 12.5}%` }}><PieceArt kind={NAMES[p.toLowerCase()].kind} dark={p > 'a'} /></span>]
          }).sort((a, b) => (a.key! < b.key! ? -1 : 1))}
        </div>
      </div>
      <div className="shop">
        <p className="mono">{at + 1} / {all.length}{done && ' ✓'}</p>
        <div>
          <h3 className="name" role="status">{said}</h3>
          <p>{puzzle.own ? puzzle.note || t({ en: 'From my own game.', ru: 'Из моей партии.' }) : t({ en: 'A practice position.', ru: 'Учебная позиция.' })}</p>
        </div>
        {asking && (
          <div className="kit" dir="ltr">
            {['q', 'r', 'b', 'n'].map((promo) => (
              <button key={promo} onClick={() => go({ ...asking, promo })}><PieceArt kind={NAMES[promo].kind} dark={!start.white} /><span>{t(NAMES[promo].name)}</span></button>
            ))}
          </div>
        )}
        <div className="toolbar">
          <button className={'btn' + (won ? ' save' : '')} onClick={() => open(at + 1)}>{t({ en: 'Next one', ru: 'Следующая' })}</button>
          {!won && <button className="btn" disabled={hint} onClick={() => setHint(true)}>{t({ en: 'Which piece?', ru: 'Какой фигурой?' })}</button>}
        </div>
        {owner && (
          <p className="hint">
            {t({ en: `From my games: ${mine.length}. Practice positions fill the list up to ${ENOUGH}.`, ru: `Из моих партий: ${mine.length}. Учебные дополняют список до ${ENOUGH}.` })}
            <Pencil label={t({ en: 'positions', ru: 'позиции' })} onClick={openList} />
          </p>
        )}
      </div>
    </div>
  )
}
