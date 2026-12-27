import assert from 'node:assert/strict'
import { test } from 'node:test'
import { advance, attacks, begin, busy, canPlace, COST, N, place, spare, type Battle, type Kind } from '../src/games/defense.ts'
import { flagOf, flagsIn, LAND, PLACES } from '../src/games/earth.ts'
import { closest } from '../src/games/commands.ts'
import { lost, wall } from '../src/games/lost.ts'
import { body, round, world } from '../src/games/physics.ts'
import { rally } from '../src/games/rally.ts'

/** The same dice every time. */
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const at = (name: string) => 'abcdefgh'.indexOf(name[0]) + (N - Number(name[1])) * N

test('rally: a racket under the feather keeps it going, no racket ends it', () => {
  for (const [w, h] of [[320, 300], [980, 340]]) {
    const g = rally(w, h, dice(7))
    for (let t = 0; t < 60 * 120 && !g.over; t++) { g.point(g.shuttle.x, g.shuttle.y + 8); g.step(1 / 120) }
    assert.ok(!g.over && g.hits > 20, `${w}: ${g.hits}`)
    g.point(0, 0)
    for (let t = 0; t < 8 * 120 && !g.over; t++) g.step(1 / 120)
    assert.ok(g.over)
  }
})

test('rally: the feather never goes through the net', () => {
  const g = rally(640, 320, dice(3))
  let last = g.shuttle
  for (let t = 0; t < 90 * 120; t++) {
    g.point(g.shuttle.x, g.shuttle.y)
    g.step(1 / 120)
    const s = g.shuttle
    if ((last.x - 320) * (s.x - 320) < 0) assert.ok(s.y < 320 - 34 - 84, String(s.y))
    last = s
  }
})

test('defense: pieces attack as in chess', () => {
  const names = (k: Kind, from: string, others: string[] = []) => attacks(k, at(from), new Set(others.map(at))).map((i) => 'abcdefgh'[i % N] + (N - Math.floor(i / N))).sort()
  assert.deepEqual(names('pawn', 'e4'), ['d5', 'f5'])
  assert.deepEqual(names('knight', 'a1'), ['b3', 'c2'])
  assert.deepEqual(names('bishop', 'a1', ['c3']), ['b2', 'c3'])
  assert.deepEqual(names('rook', 'a1', ['a3', 'b1']), ['a2', 'a3', 'b1'])
  assert.equal(names('queen', 'd4').length, 27)
})

test('defense: a pawn takes diagonally, waits in front of a piece and costs a heart at the end', () => {
  const start = (foes: string[], pieces: [Kind, string][]): Battle => ({
    ...begin(dice(1)), coming: [{ beat: 99, kind: 'pawn', column: 0, quick: false, wave: 6 }],
    foes: foes.map((f, id) => ({ id, kind: 'pawn', at: at(f), quick: false, rest: false })), pieces: pieces.map(([kind, p], id) => ({ id, kind, at: at(p), rest: false })),
  })
  const taken = advance(start(['d5'], [['rook', 'e4']]))
  assert.deepEqual([taken.pieces.length, taken.foes[0].at], [0, at('e4')])
  const blocked = advance(start(['d5'], [['knight', 'd4']]))
  assert.deepEqual([blocked.pieces.length, blocked.foes[0].at], [1, at('d5')])
  const through = advance(start(['d2'], []))
  assert.deepEqual([through.hearts, through.foes.length], [2, 0])
  const caught = advance(start(['d5', 'd2'], [['rook', 'd4']]))
  assert.deepEqual([caught.taken, caught.points, caught.foes.map((f) => f.at)], [1, 9, [at('d5')]], 'takes the one that is further')
})

/** Puts the best piece it can afford where it covers the most ground. */
function sensible(b: Battle): Battle {
  const kinds: Kind[] = ['queen', 'rook', 'bishop', 'knight', 'pawn']
  for (const kind of kinds) {
    if (b.points < COST[kind]) continue
    const covered = new Set(b.pieces.flatMap((p) => attacks(p.kind, p.at, new Set())))
    const spots = Array.from({ length: N * N }, (_, i) => i).filter((i) => Math.floor(i / N) >= 5 && canPlace(b, kind, i))
    const worth = (i: number) => attacks(kind, i, busy(b)).filter((s) => !covered.has(s) && s < 56).length
    const best = spots.sort((p, q) => worth(q) - worth(p))[0]
    if (best !== undefined) return place(b, kind, best)
  }
  return b
}
test('defense: big black pieces come from the fourth wave, move as in chess and rest after it', () => {
  const plan = begin(dice(5)).coming
  assert.deepEqual([...new Set(plan.map((c) => c.wave))].length, 12)
  assert.equal(Math.min(...plan.filter((c) => c.kind !== 'pawn').map((c) => c.wave)), 4)
  const one = (kind: Kind, from: string, pieces: Battle['pieces'] = []): Battle => ({
    ...begin(dice(1)), coming: [{ beat: 99, kind: 'pawn', column: 0, quick: false, wave: 6 }], foes: [{ id: 0, kind, at: at(from), quick: false, rest: false }], pieces,
  })
  const rook = advance(one('rook', 'd8'))
  assert.equal(rook.foes[0].at, at('d5'))
  assert.equal(advance(rook).foes[0].at, at('d5'), 'rests')
  assert.ok([at('c6'), at('e6')].includes(advance(one('knight', 'd8')).foes[0].at))
  const taken = advance(one('bishop', 'd6', [{ id: 9, kind: 'knight', at: at('f4'), rest: true }]))
  assert.deepEqual([taken.pieces.length, taken.foes[0].at], [0, at('f4')])
  assert.equal(advance(one('queen', 'd3')).hearts, 2)
  const held = { ...one('pawn', 'd5', [{ id: 9, kind: 'knight', at: at('d4'), rest: false }]), coming: [] }
  assert.equal(advance(held).over, 'won', 'nobody can move any more')
  assert.equal(advance(one('rook', 'd6', [{ id: 9, kind: 'rook', at: at('d4'), rest: false }])).points, 8 + 2, 'White is quicker')
})

test('defense: hopeless without pieces, winnable with sensible ones', () => {
  let won = 0, hearts = 0
  let full = begin(dice(1))
  for (const i of [40, 41, 42]) full = place({ ...full, points: 99 }, 'knight', i)
  assert.deepEqual([full.pieces.length, spare(full, 'knight')], [2, 0], 'one chess set')
  for (let seed = 1; seed <= 60; seed++) {
    let idle = begin(dice(seed)), b = begin(dice(seed))
    while (!idle.over) idle = advance(idle)
    assert.equal(idle.over, 'lost')
    for (let n = 0; n < 900 && !b.over; n++) b = advance(sensible(b))
    assert.ok(b.over, 'the game always ends')
    if (b.over === 'won') { won++; hearts += b.hearts }
  }
  console.log(`defense: sensible player wins ${won} of 60, hearts left ${(hearts / won).toFixed(1)}`)
  assert.ok(won >= 30 && won <= 59, `won ${won} of 60`)
})

const board = [[0, 0], [104, 0], [104, 26], [0, 26]] as [number, number][]
test('physics: flat things stay stacked and come to rest', () => {
  const w = world(800, 600)
  w.bodies.push(body('a', board, 300, 560), body('b', board, 310, 500), body('c', [[0, 58], [29, 0], [58, 58]], 305, 420))
  for (let t = 0; t < 5 * 60; t++) w.tick(1 / 60)
  assert.equal(w.tower(), 3)
  assert.ok(w.still > 0.5, 'at rest')
  assert.ok(w.bodies.every((b) => Math.abs(b.x - 305) < 40 && b.y < 600))
})
test('physics: thrown things stay inside, and nothing blows up', () => {
  const w = world(500, 700)
  const r = dice(11)
  for (let i = 0; i < 8; i++) {
    const b = body('b' + i, i % 2 ? round(25) : board, 60 + i * 55, 100)
    b.vx = (r() - 0.5) * 5000
    b.vy = (r() - 0.5) * 3000
    b.spin = (r() - 0.5) * 20
    w.bodies.push(b)
  }
  for (let t = 0; t < 12 * 60; t++) w.tick(1 / 60)
  for (const b of w.bodies) assert.ok(b.x > 0 && b.x < 500 && b.y > 200 && b.y < 700, `${b.id} at ${b.x}, ${b.y}`)
  assert.ok(w.still > 0.2, 'at rest')
})
test('physics: held by a corner, a shape is put down flat and three make a tower', () => {
  const w = world(800, 600)
  for (const [i, x] of [60, 620, 735].entries()) w.bodies.push(body('s' + i, board, x, 580))
  w.bodies[1].a = w.bodies[2].a = Math.PI * 0.9
  for (let i = 0; i < 3; i++) {
    const b = w.bodies[i]
    w.held = { body: b, at: [40, 5], x: b.x, y: b.y }
    for (let t = 0; t < 90; t++) { Object.assign(w.held, { x: 440, y: 480 - i * 30 }); w.tick(1 / 60) }
    for (let t = 0; t < 40; t++) { Object.assign(w.held, { y: Math.min(588 - i * 27, 480 - i * 30 + t * 4) }); w.tick(1 / 60) }
    w.held = null
    for (let t = 0; t < 120; t++) w.tick(1 / 60)
  }
  assert.equal(w.tower(), 3)
})
test('physics: the hand carries a shape and lets go of it', () => {
  const w = world(800, 600)
  const b = body('a', board, 100, 580)
  w.bodies.push(b)
  w.held = { body: b, at: [0, 0], x: 400, y: 200 }
  for (let t = 0; t < 60; t++) w.tick(1 / 60)
  assert.ok(Math.hypot(b.x - 400, b.y - 200) < 12, `${b.x}, ${b.y}`)
  w.held = null
  for (let t = 0; t < 180; t++) w.tick(1 / 60)
  assert.ok(b.y > 570)
})

test('globe: flags in the text become places on the map', () => {
  assert.deepEqual(flagsIn('Travelling 🇨🇳 🇭🇰 🇹🇼 🇰🇷 🇯🇵 🇹🇭 🇻🇳'), ['CN', 'HK', 'TW', 'KR', 'JP', 'TH', 'VN'])
  assert.deepEqual(flagsIn('no flags 🥰'), [])
  assert.equal(flagOf('IL'), '🇮🇱')
  for (const [code, [x, y]] of Object.entries(PLACES)) assert.ok(/^[A-Z]{2}$/.test(code) && Math.abs(x) <= 180 && Math.abs(y) < 90, code)
  assert.ok(LAND.every((ring) => ring.length % 2 === 0 && ring.length > 5))
})

test('terminal: guesses what was meant', () => {
  assert.equal(closest('hepl', ['help', 'open', 'ls']), 'help')
  assert.equal(closest('whoam', ['help', 'whoami']), 'whoami')
  assert.equal(closest('banana', ['help', 'whoami', 'ls']), null)
  assert.equal(closest('xy', ['ls', 'lang']), null)
})

test('404: the wall spells the number and fits', () => {
  for (const w of [280, 320, 640, 1100]) {
    const all = wall(w)
    assert.equal(all.length, 30)
    assert.ok(all.every((b) => b.x >= 8 && b.x + b.w <= w - 8), String(w))
  }
})

test('404: a bar under the ball always clears the wall, on any width', () => {
  for (const w of [280, 330, 900])
    for (let seed = 1; seed <= 12; seed++) {
      const g = lost(w, 380, dice(seed * 101)), aim = dice(seed * 77)
      let off = 0, t = 0
      for (; t < 240 * 120 && !g.over; t++) {
        if (g.ball.vy < 0) off = (aim() - 0.5) * 0.8
        g.point(g.ball.x + off * g.bar.w)
        g.step(1 / 120)
        assert.ok(g.ball.x >= 0 && g.ball.x <= w && Number.isFinite(g.ball.y))
      }
      assert.ok(g.over, `${w}, ${seed}: ${g.bricks.length} left`)
    }
})

test('404: a dropped ball comes back to the bar and the broken bricks stay broken', () => {
  const g = lost(640, 380, dice(5))
  for (let t = 0; t < 120 * 120 && g.bricks.length > 26; t++) { g.point(g.ball.x); g.step(1 / 120) }
  const left = g.bricks.length
  assert.ok(left <= 26)
  let dropped = false, back = false
  for (let t = 0; t < 30 * 120 && !back; t++) {
    g.point(g.ball.x < 320 ? 640 : 0)
    g.step(1 / 120)
    if (g.ball.y > 380) dropped = true
    else if (dropped) back = true
  }
  assert.ok(back && !g.over && g.bricks.length <= left)
})
