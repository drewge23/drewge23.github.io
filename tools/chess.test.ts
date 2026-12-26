import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answer, defend, holds, inCheck, isMate, keys, moves, play, PRACTICE, puzzleDepth, readFen, readList, squareName, type Position } from '../src/games/chess.ts'

const count = (p: Position, deep: number): number => (deep === 0 ? 1 : moves(p).reduce((n, m) => n + count(play(p, m), deep - 1), 0))
const named = (fen: string, n: number) => keys(readFen(fen)!, n).map((m) => squareName(m.from) + squareName(m.to) + (m.promo ?? ''))
const BACK = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', QUEEN = '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1'

test('chess: finds exactly as many moves as the published counts for these positions', () => {
  assert.equal(count(readFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')!, 3), 8902)
  // castling, pins, en passant, promotion
  assert.equal(count(readFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')!, 3), 97862)
  assert.equal(count(readFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1')!, 4), 43238)
  assert.equal(count(readFen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1')!, 3), 9467)
})
test('chess: every practice position is mate in as many moves as it says, with one first move', () => {
  assert.deepEqual(PRACTICE.map((p) => puzzleDepth({ fen: p.fen, note: '' })), PRACTICE.map((p) => p.n))
  assert.deepEqual(PRACTICE.map((p) => named(p.fen, p.n).join()), ['h4h7', 'b3g8', 'c7c8r', 'b3b8', 'f7f8n', 'a1a6', 'f3f6', 'f7h6', 'd3d8', 'd3f5'])
})
test('chess: the defence plays on to the last move, and mate still comes in time', () => {
  for (const { fen, n } of PRACTICE) {
    let p = readFen(fen)!
    for (let left = n; left > 0; left--) {
      p = play(p, keys(p, left)[0])
      assert.equal(isMate(p), left === 1, fen)
      if (left > 1) p = play(p, defend(p, left - 1)!)
    }
  }
})
test('chess: a wrong first move lets the defence out', () => {
  const p = readFen(PRACTICE[2].fen)!
  const queen = play(p, moves(p).find((m) => m.promo === 'q')!)
  assert.ok(!holds(queen, 1) && !defend(queen, 1)) // stalemate
  const q = readFen(PRACTICE[3].fen)!, slow = play(q, moves(q).find((m) => squareName(m.from) + squareName(m.to) === 'a2a3')!)
  assert.ok(!holds(slow, 1) && !holds(play(slow, defend(slow, 1)!), 0))
})
test('chess: a wrong move is told why', () => {
  const after = (fen: string, from: string, to: string) => {
    const p = readFen(fen)!
    return answer(play(p, moves(p).find((m) => squareName(m.from) === from && squareName(m.to) === to)!))
  }
  assert.equal(after(BACK, 'd1', 'd7').why, 'quiet')
  assert.deepEqual(after(QUEEN, 'g1', 'h1'), { why: 'runs', at: 'g8' })
  assert.deepEqual(after('3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1', 'e1', 'e8'), { why: 'takes', at: 'e8' })
  assert.equal(after('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', 'f1', 'f7').why, 'stalemate')
})
test('chess: bad lines are turned away, good ones keep their note', () => {
  for (const bad of ['', 'hello', '8/8/8/8/8/8/8/8 w - - 0 1', '6k1/5ppp/8/8/8/8/5PPP/3R2K w', 'k6R/8/8/8/8/8/8/7K w - - 0 1']) assert.equal(readFen(bad), null, bad)
  assert.equal(puzzleDepth({ fen: BACK, note: '' }), 0) // mate in one is too short
  assert.deepEqual(readList(`\n ${BACK} | blitz | 2024 \n${QUEEN}\n`), [{ fen: BACK, note: 'blitz | 2024' }, { fen: QUEEN, note: '' }])
  assert.ok(isMate(readFen('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')!) && inCheck(readFen('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')!))
})
