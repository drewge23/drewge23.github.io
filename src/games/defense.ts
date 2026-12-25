/**
 * Tower defense by the rules of chess. Black pawns walk down the board; every beat each white piece takes one pawn
 * it really attacks. A pawn takes back diagonally, stops in front of a piece, and costs a heart if it gets through.
 */
export type Kind = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen'
export const COST: Record<Kind, number> = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 }
export const N = 8, HEARTS = 3, WAVES = 6, FIRST_ROW = 2
export type Piece = { id: number; kind: Kind; at: number; rest: boolean }
export type Foe = { id: number; at: number; quick: boolean }
export type Battle = {
  beat: number; points: number; hearts: number; taken: number; wave: number
  pieces: Piece[]; foes: Foe[]
  /** What still has to come: the beat, the column, and whether its first step is a double one. */
  coming: { beat: number; column: number; quick: boolean; wave: number }[]
  /** Squares where something was taken on this beat. */
  hits: number[]
  over: null | 'won' | 'lost'
  next: number
}
const col = (i: number) => i % N, row = (i: number) => Math.floor(i / N)
const on = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N
const STRAIGHT = [[0, -1], [1, 0], [0, 1], [-1, 0]], DIAGONAL = [[1, -1], [1, 1], [-1, 1], [-1, -1]]
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

/** Squares a white piece attacks; lines stop at the first piece in the way. */
export function attacks(kind: Kind, at: number, busy: Set<number>): number[] {
  const jump = (list: number[][]) => list.flatMap(([dx, dy]) => (on(col(at) + dx, row(at) + dy) ? [at + dx + dy * N] : []))
  if (kind === 'pawn') return jump([[-1, -1], [1, -1]])
  if (kind === 'knight') return jump(KNIGHT)
  return (kind === 'rook' ? STRAIGHT : kind === 'bishop' ? DIAGONAL : [...STRAIGHT, ...DIAGONAL]).flatMap(([dx, dy]) => {
    const out: number[] = []
    for (let x = col(at) + dx, y = row(at) + dy; on(x, y); x += dx, y += dy) {
      out.push(y * N + x)
      if (busy.has(y * N + x)) break
    }
    return out
  })
}

export function begin(random = Math.random): Battle {
  const coming: Battle['coming'] = []
  let beat = 2
  for (let wave = 0; wave < WAVES; wave++) {
    const count = 3 + wave, together = wave > 2 ? 2 : 1
    for (let i = 0; i < count; i += together) {
      const columns = new Set<number>()
      while (columns.size < Math.min(together, count - i)) columns.add(Math.floor(random() * N))
      for (const column of columns) coming.push({ beat, column, quick: wave > 1 && random() < 0.35, wave: wave + 1 })
      beat += 1
    }
    beat += 4
  }
  return { beat: 0, points: 8, hearts: HEARTS, taken: 0, wave: 1, pieces: [], foes: [], coming, hits: [], over: null, next: 1 }
}

export const busy = (b: Battle) => new Set([...b.pieces, ...b.foes].map((x) => x.at))
export const canPlace = (b: Battle, kind: Kind, at: number) => !b.over && b.points >= COST[kind] && row(at) >= FIRST_ROW && !busy(b).has(at)

export const place = (b: Battle, kind: Kind, at: number): Battle =>
  canPlace(b, kind, at) ? { ...b, points: b.points - COST[kind], pieces: [...b.pieces, { id: b.next, kind, at, rest: false }], next: b.next + 1 } : b

export function advance(b: Battle): Battle {
  if (b.over) return b
  let { points, hearts, taken, wave, next } = b
  let foes = [...b.foes], pieces = [...b.pieces]
  const hits: number[] = []
  // white takes: cheap pieces first, always the pawn that got furthest
  pieces = [...pieces].sort((p, q) => COST[p.kind] - COST[q.kind]).map((p) => {
    if (p.rest) return { ...p, rest: false }
    const seen = new Set(attacks(p.kind, p.at, new Set([...pieces, ...foes].map((x) => x.at))))
    const prey = foes.filter((f) => seen.has(f.at)).sort((f, h) => h.at - f.at)[0]
    if (!prey) return p
    foes = foes.filter((f) => f !== prey)
    hits.push(prey.at)
    points++
    taken++
    return { ...p, rest: true }
  })
  // black walks, the front pawns first
  const moved: Foe[] = []
  for (const f of foes.sort((p, q) => q.at - p.at)) {
    const prey = pieces.find((p) => row(p.at) === row(f.at) + 1 && Math.abs(col(p.at) - col(f.at)) === 1)
    let at = f.at
    if (prey) {
      pieces = pieces.filter((p) => p !== prey)
      hits.push(prey.at)
      at = prey.at
    } else {
      const free = (i: number) => !pieces.some((p) => p.at === i) && !moved.some((m) => m.at === i)
      if (free(at + N)) at += N
      if (f.quick && at !== f.at && row(at) < N - 1 && free(at + N)) at += N
    }
    if (row(at) === N - 1) hearts--
    else moved.push({ ...f, at, quick: false })
  }
  const beat = b.beat + 1
  const coming = b.coming.filter((c) => {
    if (c.beat > beat || moved.some((m) => m.at === c.column)) return true
    moved.push({ id: next++, at: c.column, quick: c.quick })
    wave = c.wave
    return false
  })
  hearts = Math.max(0, hearts)
  return { beat, points, hearts, taken, wave, pieces, foes: moved, coming, hits, next, over: !hearts ? 'lost' : !coming.length && !moved.length ? 'won' : null }
}
