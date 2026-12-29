/** The rules of chess, just enough to tell whether a move is mate. Squares: 0 = a8, 63 = h1. White pieces are capitals. */
export type Position = { board: (string | null)[]; white: boolean; castling: string; passant: number }
export type Move = { from: number; to: number; promo?: string }

const col = (i: number) => i % 8, row = (i: number) => i >> 3
const on = (x: number, y: number) => x >= 0 && y >= 0 && x < 8 && y < 8
const STRAIGHT = [[0, -1], [1, 0], [0, 1], [-1, 0]], DIAGONAL = [[1, -1], [1, 1], [-1, 1], [-1, -1]]
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const isWhite = (p: string) => p < 'a'
export const squareName = (i: number) => 'abcdefgh'[col(i)] + (8 - row(i))
const squareAt = (s: string) => (/^[a-h][1-8]$/.test(s) ? 'abcdefgh'.indexOf(s[0]) + (8 - Number(s[1])) * 8 : -1)

/** Reads a FEN line, as copied from Chess.com or Lichess. null = this is not a possible position. */
export function readFen(fen: string): Position | null {
  const [rows, side = 'w', castling = '-', passant = '-'] = fen.trim().split(/\s+/)
  if (!/^[wb]$/.test(side)) return null
  const lines = rows.split('/').map((r) => r.replace(/[1-8]/g, (n) => '.'.repeat(Number(n))))
  if (lines.length !== 8 || lines.some((l) => !/^[.pnbrqkPNBRQK]{8}$/.test(l))) return null
  const all = lines.join('')
  if (all.split('K').length !== 2 || all.split('k').length !== 2 || /p/i.test(lines[0] + lines[7])) return null
  const p = { board: [...all].map((c) => (c === '.' ? null : c)), white: side === 'w', castling, passant: squareAt(passant) }
  return inCheck(p, !p.white) ? null : p
}

function attacked(board: Position['board'], at: number, byWhite: boolean) {
  const x = col(at), y = row(at)
  const is = (dx: number, dy: number, kinds: string) => {
    const p = on(x + dx, y + dy) && board[(y + dy) * 8 + x + dx]
    return !!p && isWhite(p) === byWhite && kinds.includes(p.toLowerCase())
  }
  const line = (ways: number[][], kinds: string) =>
    ways.some(([dx, dy]) => {
      let n = 1
      while (on(x + dx * n, y + dy * n) && !board[(y + dy * n) * 8 + x + dx * n]) n++
      return is(dx * n, dy * n, kinds)
    })
  const back = byWhite ? 1 : -1
  return is(-1, back, 'p') || is(1, back, 'p') || KNIGHT.some(([dx, dy]) => is(dx, dy, 'n'))
    || [...STRAIGHT, ...DIAGONAL].some(([dx, dy]) => is(dx, dy, 'k')) || line(STRAIGHT, 'rq') || line(DIAGONAL, 'bq')
}
/** Is the king of this side attacked? By default the side whose turn it is. */
export const inCheck = (p: Position, white = p.white) => attacked(p.board, p.board.indexOf(white ? 'K' : 'k'), !white)

export function play(p: Position, { from, to, promo }: Move): Position {
  const board = [...p.board], piece = board[from]!, kind = piece.toLowerCase()
  board[to] = promo ? (p.white ? promo.toUpperCase() : promo) : piece
  board[from] = null
  if (kind === 'p' && to === p.passant) board[to + (p.white ? 8 : -8)] = null
  if (kind === 'k' && Math.abs(to - from) === 2) {
    const right = to > from
    board[right ? to - 1 : to + 1] = board[right ? to + 1 : to - 2]
    board[right ? to + 1 : to - 2] = null
  }
  let castling = p.castling
  for (const [right, squares] of [['K', [60, 63]], ['Q', [60, 56]], ['k', [4, 7]], ['q', [4, 0]]] as const)
    if (squares.some((s) => s === from || s === to)) castling = castling.replace(right, '')
  return { board, white: !p.white, castling, passant: kind === 'p' && Math.abs(to - from) === 16 ? (from + to) / 2 : -1 }
}

/** Every legal move of the side whose turn it is. */
export function moves(p: Position): Move[] {
  const out: Move[] = []
  p.board.forEach((piece, from) => {
    if (!piece || isWhite(piece) !== p.white) return
    const x = col(from), y = row(from), kind = piece.toLowerCase()
    const free = (i: number) => !p.board[i]
    const foe = (i: number) => !!p.board[i] && isWhite(p.board[i]!) !== p.white
    const step = (ways: number[][], far: boolean) => {
      for (const [dx, dy] of ways)
        for (let n = 1; on(x + dx * n, y + dy * n); n++) {
          const to = (y + dy * n) * 8 + x + dx * n
          if (free(to) || foe(to)) out.push({ from, to })
          if (!free(to) || !far) break
        }
    }
    if (kind === 'n') step(KNIGHT, false)
    if (kind === 'k') {
      step([...STRAIGHT, ...DIAGONAL], false)
      for (const [right, way, gap] of [['k', 1, [1, 2]], ['q', -1, [1, 2, 3]]] as const)
        if (from === (p.white ? 60 : 4) && p.castling.includes(p.white ? right.toUpperCase() : right) && p.board[from + (way > 0 ? 3 : -4)]?.toLowerCase() === 'r'
          && gap.every((n) => free(from + n * way)) && [0, 1].every((n) => !attacked(p.board, from + n * way, !p.white))) out.push({ from, to: from + 2 * way })
    }
    if (kind === 'r' || kind === 'q') step(STRAIGHT, true)
    if (kind === 'b' || kind === 'q') step(DIAGONAL, true)
    if (kind === 'p') {
      const up = p.white ? -8 : 8
      const push = (to: number) => (row(to) % 7 ? out.push({ from, to }) : out.push(...['q', 'r', 'b', 'n'].map((promo) => ({ from, to, promo }))))
      if (free(from + up)) {
        push(from + up)
        if (y === (p.white ? 6 : 1) && free(from + 2 * up)) out.push({ from, to: from + 2 * up })
      }
      for (const dx of [-1, 1]) if (on(x + dx, 0) && (foe(from + up + dx) || from + up + dx === p.passant)) push(from + up + dx)
    }
  })
  return out.filter((m) => !inCheck({ ...play(p, m), white: p.white }))
}
export const isMate = (p: Position) => inCheck(p) && !moves(p).length

/** Checks first: forced mates are mostly made of them, so the search ends sooner. */
const eager = (p: Position) =>
  moves(p).map((m) => ({ m, next: play(p, m) })).map((x) => ({ ...x, check: inCheck(x.next) })).sort((a, b) => Number(b.check) - Number(a.check))

/** Can the side to move force mate in at most `n` moves? */
export const forces = (p: Position, n: number): boolean =>
  eager(p).some(({ next, check }) => (n > 1 || check) && holds(next, n - 1))
/** After a move of the winning side: does every answer still end in mate within `n` more moves? */
export function holds(after: Position, n: number): boolean {
  const all = moves(after)
  if (!all.length) return inCheck(after)
  return n > 0 && all.every((m) => forces(play(after, m), n))
}
/** First moves that force mate in at most `n`. */
export const keys = (p: Position, n: number) => moves(p).filter((m) => holds(play(p, m), n - 1))
/** In how many moves the side to move can force mate; 0 = not within `most`. */
export function depth(p: Position, most = 3): number {
  for (let n = 1; n <= most; n++) if (forces(p, n)) return n
  return 0
}
/** The answer that holds out longest, or gets away from mate within `n` moves altogether. */
export function defend(after: Position, n: number): Move | null {
  const all = moves(after)
  const free = all.find((m) => !forces(play(after, m), n))
  if (free) return free
  for (let k = n - 1; k > 0; k--) {
    const long = all.find((m) => !forces(play(after, m), k))
    if (long) return long
  }
  return all[0] ?? null
}

/** Why a move is not mate, with the answer that spoils it. */
export function answer(after: Position): { why: 'quiet' | 'stalemate' | 'runs' | 'takes' | 'blocks'; at: string } {
  const all = moves(after)
  if (!inCheck(after)) return { why: all.length ? 'quiet' : 'stalemate', at: '' }
  const runs = all.find((m) => after.board[m.from]!.toLowerCase() === 'k')
  const m = runs ?? all.find((x) => after.board[x.to]) ?? all[0]
  return { why: runs ? 'runs' : after.board[m.to] ? 'takes' : 'blocks', at: squareName(m.to) }
}

export type Puzzle = { fen: string; note: string }
/** One position per line: a FEN, then, if wanted, "|" and a few words about it. */
export const readList = (text: string): Puzzle[] =>
  text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [fen, ...note] = l.split('|')
    return { fen: fen.trim(), note: note.join('|').trim() }
  })
/** 2 or 3 = mate can be forced in that many moves, and not sooner. */
export const puzzleDepth = ({ fen }: Puzzle) => {
  const p = readFen(fen), n = p ? depth(p) : 0
  return n > 1 ? n : 0
}

/** Well-known patterns and finishes, easier ones first. `n` = mate in how many moves; the first move is always the only one (see the tests). */
export const PRACTICE: { fen: string; n: number; en?: string; ru?: string; he?: string; fr?: string }[] = [
  { fen: '5r1k/4Nppp/8/8/7Q/3R4/6PP/6K1 w - - 0 1', n: 2 },
  { fen: 'r6k/6pp/7N/8/8/1Q6/6PP/6K1 w - - 0 1', n: 2 },
  { fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', n: 2 },
  { fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1', n: 2, en: 'Morphy at the opera, Paris 1858.', ru: 'Морфи в опере, Париж, 1858.', he: 'מורפי באופרה, פריז 1858.', fr: 'Morphy à l’opéra, Paris 1858.' },
  { fen: '8/R4P2/7k/8/5K2/8/8/8 w - - 0 1', n: 2 },
  { fen: 'kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1', n: 2, en: 'A problem by Paul Morphy.', ru: 'Задача Пола Морфи.', he: 'תרגיל של פול מורפי.', fr: 'Un problème de Paul Morphy.' },
  { fen: 'r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 0 1', n: 2, en: 'Anderssen against Kieseritzky, London 1851.', ru: 'Андерсен против Кизерицкого, Лондон, 1851.', he: 'אנדרסן נגד קיזריצקי, לונדון 1851.', fr: 'Anderssen contre Kieseritzky, Londres 1851.' },
  { fen: 'r5k1/5Npp/8/8/2Q5/8/6PP/6K1 w - - 0 1', n: 3 },
  { fen: 'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 1', n: 3, en: 'Réti against Tartakower, Vienna 1910.', ru: 'Рети против Тартаковера, Вена, 1910.', he: 'רטי נגד טרטקובר, וינה 1910.', fr: 'Réti contre Tartakover, Vienne 1910.' },
  { fen: '1r4r1/pbpknp1p/1b3P2/8/8/B1PB1q2/P4PPP/3R2K1 w - - 0 1', n: 3, en: 'Anderssen against Dufresne, Berlin 1852.', ru: 'Андерсен против Дюфреня, Берлин, 1852.', he: 'אנדרסן נגד דופרן, ברלין 1852.', fr: 'Anderssen contre Dufresne, Berlin 1852.' },
]
