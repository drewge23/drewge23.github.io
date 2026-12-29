import { useEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../core/content'
import { useI18n, type L } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { Pencil } from '../ui/bits'
import { useEditor } from '../ui/Editor'
import { useOwner } from '../ui/entries'
import { answer, defend, holds, isMate, keys, moves, play, PRACTICE, puzzleDepth, readFen, readList, squareName, type Move, type Position } from './chess.ts'
import type { Kind } from './defense.ts'
import { boardKeys, PieceArt } from './pieces'

const NAMES: Record<string, { kind: Kind | 'king'; name: L }> = {
  p: { kind: 'pawn', name: { en: 'pawn', ru: 'пешка', he: 'רגלי', fr: 'pion' } }, n: { kind: 'knight', name: { en: 'knight', ru: 'конь', he: 'פרש', fr: 'cavalier' } },
  b: { kind: 'bishop', name: { en: 'bishop', ru: 'слон', he: 'רץ', fr: 'fou' } }, r: { kind: 'rook', name: { en: 'rook', ru: 'ладья', he: 'צריח', fr: 'tour' } },
  q: { kind: 'queen', name: { en: 'queen', ru: 'ферзь', he: 'מלכה', fr: 'dame' } }, k: { kind: 'king', name: { en: 'king', ru: 'король', he: 'מלך', fr: 'roi' } },
}
/** Practice positions fill up the list until there are this many. */
const ENOUGH = PRACTICE.length

/** Where everything stands after these moves. `ids` = the square each piece started on, so that the same element travels. */
function follow(start: Position, line: Move[]) {
  let p = start
  let ids = start.board.map((_, i) => i)
  for (const m of line) {
    const castled = p.board[m.from]!.toLowerCase() === 'k' && Math.abs(m.to - m.from) === 2
    p = play(p, m)
    ids = [...ids]
    ids[m.to] = ids[m.from]
    if (castled) ids[(m.from + m.to) / 2] = ids[m.to > m.from ? m.to + 1 : m.to - 2]
  }
  return { p, ids }
}

export default function MateGame() {
  const { t } = useI18n()
  const { award } = useProgress()
  const { text, update } = useContent()
  const edit = useEditor()
  const owner = useOwner()
  const list = text('mate.positions')
  const all = useMemo(() => {
    const mine = readList(list).filter((p) => readFen(p.fen)).map((p) => ({ fen: p.fen, note: { en: p.note, ru: p.note } as L, own: true }))
    return [...mine, ...PRACTICE.filter((p) => !mine.some((m) => m.fen === p.fen)).slice(0, Math.max(0, ENOUGH - mine.length)).map((p) => ({ fen: p.fen, note: { en: p.en ?? '', ru: p.ru ?? '', he: p.he, fr: p.fr } as L, own: false }))]
  }, [list])
  const mine = all.filter((p) => p.own)

  const [solved, setSolved] = useState<string[]>(() => load('mates', []))
  const [fen, setFen] = useState(() => all.find((p) => !solved.includes(p.fen))?.fen ?? all[0].fen)
  const at = Math.max(0, all.findIndex((p) => p.fen === fen))
  const puzzle = all[at]
  const start = useMemo(() => readFen(puzzle.fen)!, [puzzle.fen])
  const deep = useMemo(() => puzzleDepth({ fen: puzzle.fen, note: '' }) || 3, [puzzle.fen])

  /** Moves of both sides so far. */
  const [line, setLine] = useState<Move[]>([])
  /** What is wrong with the last move; it is taken back in a moment. */
  const [bad, setBad] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  /** A pawn on the last row waits to be told what to become. */
  const [asking, setAsking] = useState<Move | null>(null)
  const [hint, setHint] = useState<number[]>([])
  const [tab, setTab] = useState(36)
  const timer = useRef(0)
  const later = (f: () => void, ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(f, ms) }

  const clear = () => { clearTimeout(timer.current); setLine([]); setBad(''); setPicked(null); setAsking(null); setHint([]) }
  const open = (n: number) => { clear(); setFen(all[(n + all.length) % all.length].fen) }
  useEffect(() => () => clearTimeout(timer.current), [])

  const { p: now, ids } = follow(start, line)
  const board = now.board, last = line[line.length - 1]
  const myTurn = line.length % 2 === 0
  /** How many moves are left, this one included. */
  const left = deep - Math.floor(line.length / 2)
  const won = !myTurn && isMate(now)
  const done = solved.includes(puzzle.fen)
  const can = picked === null || !myTurn ? [] : moves(now).filter((m) => m.from === picked)
  // whoever moves sits at the bottom
  const turn = (i: number) => (start.white ? i : 63 - i)

  /** The first word on why a move doesn't work. */
  const wrong = (after: Position) => {
    if (left > 1) {
      const r = defend(after, left - 1)
      if (r) {
        const name = t(NAMES[after.board[r.from]!.toLowerCase()].name), to = squareName(r.to)
        return after.white
          ? t({ en: `Not that one. White answers ${name} to ${to}, and the mate comes too late.`, ru: `Не то. Белые отвечают: ${name} на ${to}, и мат не успевает.`, he: `לא זה. הלבן עונה: ${name} ל־${to}, והמט מגיע מאוחר מדי.`, fr: `Pas celui-là. Les blancs répondent ${name} en ${to}, et le mat arrive trop tard.` })
          : t({ en: `Not that one. Black answers ${name} to ${to}, and the mate comes too late.`, ru: `Не то. Чёрные отвечают: ${name} на ${to}, и мат не успевает.`, he: `לא זה. השחור עונה: ${name} ל־${to}, והמט מגיע מאוחר מדי.`, fr: `Pas celui-là. Les noirs répondent ${name} en ${to}, et le mat arrive trop tard.` })
      }
    }
    const { why, at: sq } = answer(after)
    return {
      quiet: t({ en: 'That isn’t even check.', ru: 'Тут даже нет шаха.', he: 'זה אפילו לא שח.', fr: 'Il n’y a même pas échec.' }),
      stalemate: t({ en: 'Stalemate: no check, and nowhere to go. A draw.', ru: 'Пат: шаха нет, а ходить некуда. Ничья.', he: 'פט: אין שח, ואין לאן ללכת. תיקו.', fr: 'Pat : pas d’échec, et aucun coup possible. Partie nulle.' }),
      runs: t({ en: `Not mate: the king goes to ${sq}.`, ru: `Не мат: король уходит на ${sq}.`, he: `לא מט: המלך הולך ל־${sq}.`, fr: `Pas mat : le roi va en ${sq}.` }),
      takes: t({ en: `Not mate: your piece gets taken on ${sq}.`, ru: `Не мат: фигуру съедают на ${sq}.`, he: `לא מט: הכלי שלכם מוכה ב־${sq}.`, fr: `Pas mat : ta pièce est prise en ${sq}.` }),
      blocks: t({ en: `Not mate: a piece steps in on ${sq}.`, ru: `Не мат: шах закрывают на ${sq}.`, he: `לא מט: כלי חוסם ב־${sq}.`, fr: `Pas mat : une pièce s’interpose en ${sq}.` }),
    }[why]
  }
  const go = (m: Move) => {
    const next = [...line, m], after = play(now, m)
    setLine(next)
    setPicked(null)
    setAsking(null)
    setHint([])
    if (isMate(after)) {
      award('mate', puzzle.fen)
      const known = [...new Set([...solved, puzzle.fen])]
      setSolved(known)
      save('mates', known)
      return
    }
    // the move is drawn first, then thought about
    later(() => {
      if (holds(after, left - 1)) return later(() => setLine([...next, defend(after, left - 1)!]), 250)
      setBad(wrong(after))
      later(() => { setLine(line); setBad('') }, 3600)
    }, 380)
  }
  const press = (i: number) => {
    if (won || asking) return
    if (bad) { clearTimeout(timer.current); setLine(line.slice(0, -1)); setBad(''); setPicked(null); return }
    if (!myTurn) return
    const own = board[i] && board[i]! < 'a' === start.white
    if (own) return setPicked(i === picked ? null : i)
    const to = can.filter((m) => m.to === i)
    if (to.length > 1) setAsking(to[0])
    else if (to.length) go(to[0])
    else setPicked(null)
  }

  const openList = () =>
    edit({
      title: { en: 'Positions from my games', ru: 'Позиции из моих партий' },
      values: { list },
      fields: () => [{
        key: 'list', type: 'area', rows: 9, label: { en: 'One position per line', ru: 'По одной позиции на строке' },
        hint: {
          en: 'On Chess.com open a game, go to the moment two or three moves before mate, press Share and copy the FEN. After it you can add | and a few words. Visitors see these.',
          ru: 'На Chess.com открой партию, встань на момент за два или три хода до мата, нажми Share и скопируй FEN. После него можно добавить | и пару слов. Это видят гости.',
        },
      }],
      check: (v) => {
        // the ones already saved have been checked
        const known = mine.map((p) => p.fen), n = readList(v.list).findIndex((p) => !known.includes(p.fen) && !puzzleDepth(p)) + 1
        if (!n) return null
        return readFen(readList(v.list)[n - 1].fen)
          ? { en: `Position ${n} is not mate in two or three moves.`, ru: `В позиции ${n} нет мата в два или три хода.` }
          : { en: `Line ${n} is not a position in FEN.`, ru: `Строка ${n} не похожа на позицию в FEN.` }
      },
      onSave: (v) => { clear(); update((c) => ({ texts: { ...c.texts, 'mate.positions': { en: v.list.trim(), ru: v.list.trim() } } })) },
    })

  const IN: L[] = [{ en: 'one', ru: 'один ход', he: 'מהלך אחד', fr: 'un coup' }, { en: 'two', ru: 'два хода', he: 'שני מהלכים', fr: 'deux coups' }, { en: 'three', ru: 'три хода', he: 'שלושה מהלכים', fr: 'trois coups' }]
  const goal = IN[left - 1]
  const said = won ? t({ en: 'Mate.', ru: 'Мат.', he: 'מט.', fr: 'Mat.' })
    : bad ? bad
    : asking ? t({ en: 'What does the pawn become?', ru: 'Кем станет пешка?', he: 'למה יהפוך הרגלי?', fr: 'Que devient le pion ?' })
    : !myTurn ? t({ en: 'Hmm…', ru: 'Хм…', he: 'הממ…', fr: 'Hum…' })
    : line.length ? t({ en: `Right! Now mate in ${goal.en}.`, ru: `Верно! Теперь мат в ${goal.ru}.`, he: `נכון! עכשיו מט ב${goal.he}.`, fr: `Oui ! Maintenant, mat en ${goal.fr}.` })
    : start.white ? t({ en: `White to move. Mate in ${goal.en}.`, ru: `Ход белых. Мат в ${goal.ru}.`, he: `תור הלבן. מט ב${goal.he}.`, fr: `Trait aux blancs. Mat en ${goal.fr}.` }) : t({ en: `Black to move. Mate in ${goal.en}.`, ru: `Ход чёрных. Мат в ${goal.ru}.`, he: `תור השחור. מט ב${goal.he}.`, fr: `Trait aux noirs. Mat en ${goal.fr}.` })

  return (
    <div className="defense">
      <div className="playfield">
        <div className="board eight" dir="ltr" role="group" aria-label={t({ en: 'Chess board', ru: 'Шахматная доска', he: 'לוח שחמט', fr: 'Échiquier' })} onKeyDown={boardKeys(tab, setTab)}>
          {Array.from({ length: 64 }, (_, n) => {
            const i = turn(n), p = board[i]
            const target = can.some((m) => m.to === i), mover = hint.includes(i)
            return (
              <button
                key={n} tabIndex={n === tab ? 0 : -1} onFocus={() => setTab(n)} onClick={() => press(i)}
                aria-label={squareName(i) + (p ? `, ${p < 'a' ? t({ en: 'white', ru: 'белые', he: 'לבן', fr: 'blanc' }) : t({ en: 'black', ru: 'чёрные', he: 'שחור', fr: 'noir' })}: ${t(NAMES[p.toLowerCase()].name)}` : '')}
                aria-pressed={i === picked || undefined}
                className={[(n % 8 + (n >> 3)) % 2 ? 'dark' : '', target ? 'seen' : '', i === picked || mover || (last && (i === last.from || i === last.to)) ? 'lit' : '', target || (p && p < 'a' === start.white && !won) ? '' : 'closed'].join(' ')}
              />
            )
          })}
        </div>
        <div className="men glide" dir="ltr" aria-hidden="true">
          {board.flatMap((p, i) => {
            if (!p) return []
            const n = turn(i)
            return [<span key={`${puzzle.fen} ${ids[i]}`} style={{ left: `${(n % 8) * 12.5}%`, top: `${(n >> 3) * 12.5}%` }}><PieceArt kind={NAMES[p.toLowerCase()].kind} dark={p > 'a'} /></span>]
          }).sort((a, b) => (a.key! < b.key! ? -1 : 1))}
        </div>
      </div>
      <div className="shop">
        <p className="mono">{at + 1} / {all.length}{done && ' ✓'}</p>
        <div>
          <h3 className="name" role="status">{said}</h3>
          <p>{t(puzzle.note) || (puzzle.own ? t({ en: 'From my own game.', ru: 'Из моей партии.', he: 'ממשחק שלי.', fr: 'D’une de mes parties.' }) : t({ en: 'A practice position.', ru: 'Учебная позиция.', he: 'עמדת תרגול.', fr: 'Une position d’entraînement.' }))}</p>
        </div>
        {asking && (
          <div className="kit" dir="ltr">
            {['q', 'r', 'b', 'n'].map((promo) => (
              <button key={promo} onClick={() => go({ ...asking, promo })}><PieceArt kind={NAMES[promo].kind} dark={!start.white} /><span>{t(NAMES[promo].name)}</span></button>
            ))}
          </div>
        )}
        <div className="toolbar">
          <button className={'btn' + (won ? ' save' : '')} onClick={() => open(at + 1)}>{t({ en: 'Next one', ru: 'Следующая', he: 'הבא', fr: 'Suivant' })}</button>
          {!won && <button className="btn" disabled={hint.length > 0 || !myTurn} onClick={() => setHint(keys(now, left).map((m) => m.from))}>{t({ en: 'Which piece?', ru: 'Какой фигурой?', he: 'איזה כלי?', fr: 'Quelle pièce ?' })}</button>}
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
