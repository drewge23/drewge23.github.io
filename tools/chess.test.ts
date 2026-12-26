import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answer, inCheck, isMate, isPuzzle, mates, moves, play, PRACTICE, readFen, readList, squareName, type Position } from '../src/games/chess.ts'

const count = (p: Position, deep: number): number => (deep === 0 ? 1 : moves(p).reduce((n, m) => n + count(play(p, m), deep - 1), 0))
const named = (fen: string) => mates(readFen(fen)!).map((m) => squareName(m.from) + squareName(m.to) + (m.promo ?? ''))

test('chess: finds exactly as many moves as the published counts for these positions', () => {
  assert.equal(count(readFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')!, 3), 8902)
  // castling, pins, en passant, promotion
  assert.equal(count(readFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1')!, 3), 97862)
  assert.equal(count(readFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1')!, 4), 43238)
  assert.equal(count(readFen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1')!, 3), 9467)
})
test('chess: every practice position has one mating move', () => {
  assert.deepEqual(PRACTICE.map(named), [['d1d8'], ['g5f7'], ['g1g7'], ['d8h4'], ['e2a6'], ['a7h7'], ['h5f7'], ['c7c8q', 'c7c8r']])
})
test('chess: a wrong move is told why', () => {
  const after = (fen: string, from: string, to: string) => {
    const p = readFen(fen)!
    return answer(play(p, moves(p).find((m) => squareName(m.from) === from && squareName(m.to) === to)!))
  }
  assert.equal(after(PRACTICE[0], 'd1', 'd7').why, 'quiet')
  assert.deepEqual(after(PRACTICE[2], 'g1', 'h1'), { why: 'runs', at: 'g8' })
  assert.deepEqual(after('3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1', 'e1', 'e8'), { why: 'takes', at: 'e8' })
  assert.equal(after('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', 'f1', 'f7').why, 'stalemate')
})
test('chess: bad lines are turned away, good ones keep their note', () => {
  for (const bad of ['', 'hello', '8/8/8/8/8/8/8/8 w - - 0 1', '6k1/5ppp/8/8/8/8/5PPP/3R2K w', 'k6R/8/8/8/8/8/8/7K w - - 0 1']) assert.equal(readFen(bad), null, bad)
  assert.ok(!isPuzzle({ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', note: '' }))
  assert.deepEqual(readList(`\n ${PRACTICE[0]} | blitz | 2024 \n${PRACTICE[1]}\n`), [{ fen: PRACTICE[0], note: 'blitz | 2024' }, { fen: PRACTICE[1], note: '' }])
  assert.ok(isMate(readFen('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')!) && inCheck(readFen('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')!))
})
