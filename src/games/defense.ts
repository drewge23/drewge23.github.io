/**
 * Tower defense by the rules of chess. Black walks down the board; every beat each white piece takes one black piece
 * it really attacks. A pawn takes back diagonally and stops in front of a piece. From the fourth wave bigger pieces
 * come too: they move as in chess, at most REACH squares, and rest for a beat after a move. Whoever gets through costs a heart.
 */
export type Kind = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen'
export const COST: Record<Kind, number> = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 }
/** What White gets for taking one. */
export const PRIZE: Record<Kind, number> = { pawn: 1, knight: 1, bishop: 1, rook: 2, queen: 3 }
/** One ordinary chess set: how many of each can stand on the board at once. Without this the late waves are no trouble at all. */
export const SET: Record<Kind, number> = { pawn: 8, knight: 2, bishop: 2, rook: 2, queen: 1 }
/** Every wave: how many pawns, and who comes with them. */
const PLAN: [number, Kind[]][] = [
  [3, []], [4, []], [5, []], [5, ['knight']], [6, ['bishop']], [6, ['knight', 'knight']],
  [10, ['rook', 'knight', 'bishop']], [12, ['bishop', 'knight', 'bishop', 'knight']], [13, ['rook', 'rook', 'knight', 'knight']],
  [14, ['queen', 'bishop', 'rook']], [16, ['knight', 'rook', 'bishop', 'rook', 'queen']], [18, ['queen', 'rook', 'knight', 'queen', 'rook']],
]
export const N = 8, HEARTS = 3, WAVES = PLAN.length, FIRST_ROW = 2, REACH = 3
export type Piece = { id: number; kind: Kind; at: number; rest: boolean }
export type Foe = { id: number; kind: Kind; at: number; quick: boolean; rest: boolean }
export type Battle = {
  beat: number; points: number; hearts: number; taken: number; wave: number
  pieces: Piece[]; foes: Foe[]
  /** What still has to come: the beat, the column, and whether its first step is a double one. */
  coming: { beat: number; kind: Kind; column: number; quick: boolean; wave: number }[]
  /** Squares where something was taken on this beat. */
  hits: number[]
  over: null | 'won' | 'lost'
  next: number
}
const col = (i: number) => i % N, row = (i: number) => Math.floor(i / N)
const on = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N
const STRAIGHT = [[0, -1], [1, 0], [0, 1], [-1, 0]], DIAGONAL = [[1, -1], [1, 1], [-1, 1], [-1, -1]]
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

/** Squares a piece attacks; lines stop at the first piece in the way. `down` = a black one: its pawns look the other way, the rest see REACH squares. */
export function attacks(kind: Kind, at: number, busy: Set<number>, down = false): number[] {
  const jump = (list: number[][]) => list.flatMap(([dx, dy]) => (on(col(at) + dx, row(at) + dy) ? [at + dx + dy * N] : []))
  if (kind === 'pawn') return jump(down ? [[-1, 1], [1, 1]] : [[-1, -1], [1, -1]])
  if (kind === 'knight') return jump(KNIGHT)
  return (kind === 'rook' ? STRAIGHT : kind === 'bishop' ? DIAGONAL : [...STRAIGHT, ...DIAGONAL]).flatMap(([dx, dy]) => {
    const out: number[] = []
    for (let x = col(at) + dx, y = row(at) + dy; on(x, y) && !(down && Math.max(Math.abs(x - col(at)), Math.abs(y - row(at))) > REACH); x += dx, y += dy) {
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
    const [count, officers] = PLAN[wave], together = wave > 2 ? 2 : 1
    for (let i = 0; i < count; i += together) {
      const columns = new Set<number>()
      while (columns.size < Math.min(together, count - i)) columns.add(Math.floor(random() * N))
      for (const column of columns) coming.push({ beat, kind: 'pawn', column, quick: wave > 1 && random() < 0.35, wave: wave + 1 })
      beat += 1
    }
    for (const kind of officers) coming.push({ beat: beat++, kind, column: Math.floor(random() * N), quick: false, wave: wave + 1 })
    beat += 4
  }
  return { beat: 0, points: 8, hearts: HEARTS, taken: 0, wave: 1, pieces: [], foes: [], coming, hits: [], over: null, next: 1 }
}

export const busy = (b: Battle) => new Set([...b.pieces, ...b.foes].map((x) => x.at))
export const spare = (b: Battle, kind: Kind) => SET[kind] - b.pieces.filter((p) => p.kind === kind).length
export const canPlace = (b: Battle, kind: Kind, at: number) => !b.over && b.points >= COST[kind] && spare(b, kind) > 0 && row(at) >= FIRST_ROW && !busy(b).has(at)

export const place = (b: Battle, kind: Kind, at: number): Battle =>
  canPlace(b, kind, at) ? { ...b, points: b.points - COST[kind], pieces: [...b.pieces, { id: b.next, kind, at, rest: false }], next: b.next + 1 } : b

export function advance(b: Battle): Battle {
  if (b.over) return b
  let { points, hearts, taken, wave, next } = b
  let foes = [...b.foes], pieces = [...b.pieces]
  const hits: number[] = []
  // white takes: cheap pieces first, always the one that got furthest
  pieces = [...pieces].sort((p, q) => COST[p.kind] - COST[q.kind]).map((p) => {
    if (p.rest) return { ...p, rest: false }
    const seen = new Set(attacks(p.kind, p.at, new Set([...pieces, ...foes].map((x) => x.at))))
    const prey = foes.filter((f) => seen.has(f.at)).sort((f, h) => h.at - f.at)[0]
    if (!prey) return p
    foes = foes.filter((f) => f !== prey)
    hits.push(prey.at)
    points += PRIZE[prey.kind]
    taken++
    return { ...p, rest: true }
  })
  // black walks, the front ones first
  const moved: Foe[] = []
  const order = foes.sort((p, q) => q.at - p.at)
  for (const [i, f] of order.entries()) {
    if (f.kind !== 'pawn') {
      if (f.rest) { moved.push({ ...f, rest: false }); continue }
      const seen = attacks(f.kind, f.at, new Set([...pieces, ...moved, ...order.slice(i)].map((x) => x.at)), true)
      const prey = pieces.filter((p) => seen.includes(p.at)).sort((p, q) => COST[q.kind] - COST[p.kind])[0]
      const free = seen.filter((s) => row(s) > row(f.at) && !moved.some((m) => m.at === s))
      const deep = Math.max(...free.map(row)), ways = free.filter((s) => row(s) === deep)
      const at = prey?.at ?? ways[(f.id + b.beat) % ways.length] ?? f.at
      if (prey) { pieces = pieces.filter((p) => p !== prey); hits.push(at) }
      if (row(at) === N - 1) hearts--
      else moved.push({ ...f, at, rest: at !== f.at })
      continue
    }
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
    moved.push({ id: next++, kind: c.kind, at: c.column, quick: c.quick, rest: false })
    wave = c.wave
    return false
  })
  hearts = Math.max(0, hearts)
  // pawns can end up standing in front of White's pieces for good; if nobody else can come or move, the board is held
  const stuck = !hits.length && ![...b.pieces, ...b.foes].some((x) => x.rest) && coming.every((c) => c.beat <= beat)
    && moved.length === b.foes.length && moved.every((m) => b.foes.some((f) => f.id === m.id && f.at === m.at))
  return { beat, points, hearts, taken, wave, pieces, foes: moved, coming, hits, next, over: !hearts ? 'lost' : (!coming.length && !moved.length) || stuck ? 'won' : null }
}
