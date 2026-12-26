import { BLUE, disc, INK, MINT, PAPER, PINK, rect, stroke, YELLOW } from './draw.ts'

/** The game on the 404 page: a ball, a bar, and a wall that spells the number. */
const DIGITS: Record<string, string[]> = {
  4: ['# #', '# #', '###', '  #', '  #'],
  0: ['###', '# #', '# #', '# #', '###'],
}
const COLORS = [PINK, YELLOW, BLUE]
const COLUMNS = 11, HIGH = 22, TOP = 34, R = 8
/** Bounces off the bar without breaking anything before the next one is aimed at a brick. */
const PATIENCE = 2
type Brick = { x: number; y: number; w: number; h: number; color: string }
type Bit = Brick & { vx: number; vy: number; turn: number; spin: number }

export function wall(w: number): Brick[] {
  const wide = Math.min(52, Math.floor((w - 28) / COLUMNS)), left = (w - wide * COLUMNS) / 2
  return [...'404'].flatMap((digit, d) =>
    DIGITS[digit].flatMap((row, y) =>
      [...row].flatMap((c, x) => (c === '#' ? [{ x: left + (d * 4 + x) * wide, y: TOP + y * HIGH, w: wide, h: HIGH, color: COLORS[d] }] : []))))
}

export function lost(w: number, h: number, random = Math.random) {
  const bricks = wall(w), all = bricks.length
  const bits: Bit[] = []
  const bar = { x: w / 2, y: h - 26, w: Math.max(84, Math.min(120, w * 0.2)) }
  const ball = { x: bar.x, y: bar.y - R, vx: 0, vy: 0 }
  const keys = new Set<string>()
  /** Seconds the ball still rests on the bar. */
  let rest = 0.6, idle = 0
  const g = { bricks, bar, ball, get over() { return !bricks.length }, step, draw, press, point }

  const speed = () => 270 + ((all - bricks.length) / all) * 90
  /** Sends the ball off in this direction, never so flat that it takes ages to come back. */
  function send(x: number, y: number) {
    const long = Math.hypot(x, y) || 1, v = speed()
    const down = Math.max(0.35, Math.abs(y / long))
    ball.vy = Math.sign(y || -1) * down * v
    ball.vx = Math.sign(x) * Math.sqrt(1 - down * down) * v
  }

  function step(dt: number) {
    const go = (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * 520 * dt
    bar.x = Math.min(w - bar.w / 2, Math.max(bar.w / 2, bar.x + go))
    for (const b of bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.turn += b.spin * dt }
    while (bits.length && bits[0].y > h + 60) bits.shift()
    if (rest > 0) {
      rest -= dt
      ball.x = bar.x
      ball.y = bar.y - R
      if (rest <= 0) send(random() - 0.5, -1)
      return
    }
    ball.x += ball.vx * dt
    ball.y += ball.vy * dt
    if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx) }
    if (ball.x > w - R) { ball.x = w - R; ball.vx = -Math.abs(ball.vx) }
    if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy) }
    if (ball.y > h + R) { rest = 0.6; return } // nothing is lost: it starts from the bar again
    const off = (ball.x - bar.x) / (bar.w / 2 + R)
    if (ball.vy > 0 && Math.abs(off) < 1 && ball.y > bar.y - R && ball.y < bar.y + 8) {
      ball.y = bar.y - R
      const goal = idle >= PATIENCE ? near(ball.x, ball.y) : undefined
      idle++
      if (goal) send(goal.x + goal.w / 2 - ball.x, goal.y + goal.h / 2 - ball.y)
      else send(Math.sin(off), -Math.cos(off))
    }
    hit()
  }

  /** How far a point is from a brick, sideways and up or down. */
  const gap = (b: Brick, x: number, y: number) => ({ x: x - Math.min(b.x + b.w, Math.max(b.x, x)), y: y - Math.min(b.y + b.h, Math.max(b.y, y)) })
  function near(x: number, y: number) {
    let best: Brick | undefined, far = Infinity
    for (const b of bricks) {
      const d = gap(b, x, y), long = Math.hypot(d.x, d.y)
      if (long < far) { far = long; best = b }
    }
    return best
  }
  function hit() {
    const b = near(ball.x, ball.y)
    if (!b) return
    const d = gap(b, ball.x, ball.y)
    if (Math.hypot(d.x, d.y) >= R) return
    if (Math.abs(d.x) > Math.abs(d.y)) send(Math.sign(d.x) * Math.abs(ball.vx), ball.vy)
    else send(ball.vx, (Math.sign(d.y) || -Math.sign(ball.vy)) * Math.abs(ball.vy))
    idle = 0
    bricks.splice(bricks.indexOf(b), 1)
    bits.push({ ...b, vx: (random() - 0.5) * 90, vy: -90, turn: 0, spin: (random() - 0.5) * 5 })
  }

  function press(key: string, down: boolean) {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return false
    if (down) keys.add(key)
    else keys.delete(key)
    return true
  }
  function point(x: number) { bar.x = x }

  function draw(pen: CanvasRenderingContext2D) {
    pen.fillStyle = PAPER
    pen.fillRect(0, 0, w, h)
    for (const b of bricks) { pen.fillStyle = INK; pen.fillRect(b.x + 3, b.y + 3, b.w, b.h) }
    for (const b of bricks) rect(pen, b.color, b.x, b.y, b.w, b.h)
    for (const b of bits) {
      pen.save()
      pen.translate(b.x + b.w / 2, b.y + b.h / 2)
      pen.rotate(b.turn)
      rect(pen, b.color, -b.w / 2, -b.h / 2, b.w, b.h)
      pen.restore()
    }
    rect(pen, MINT, bar.x - bar.w / 2, bar.y, bar.w, 12, 3)
    if (ball.y < h + R) disc(pen, YELLOW, ball.x, ball.y, R, 2)
    stroke(pen, [0, h - 1, w, h - 1], 1)
  }
  return g
}
