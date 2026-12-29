import { cut, disc, hand, INK, MINT, ORANGE, PAPER, person, rect, serif, stroke, WHITE, YELLOW } from './draw.ts'

/** Badminton from the side: the visitor is on the left, Andrei on the right, and he never misses. */
const FLOOR = 34, NET = 84, REACH = 38
/** From Andrei's feet to the middle of his racket. */
const AHEAD = 37, HIGH = 62
type Spot = { x: number; y: number }

export function rally(w: number, h: number, random = Math.random) {
  const floor = h - FLOOR, net = w / 2
  const between = (a: number, b: number) => a + random() * (b - a)
  const racket = { x: w * 0.22, y: h * 0.5 }
  const keys = new Set<string>()
  const he = { x: w * 0.8, goal: w * 0.8, swing: 0 }
  let from: Spot = { x: he.x - AHEAD, y: floor - HIGH }, to: Spot = { x: w * 0.25, y: floor }
  let peak = 0, time = 0, long = 1, mine = true, swing = 0
  const g = { hits: 0, over: false, racket, get shuttle() { return at(time / long) }, step, draw, press, point }

  /** The feather slows down in the air, so it drops more steeply than it rises. */
  function at(u: number): Spot & { u: number } {
    const along = 1 - (1 - u) ** 1.5
    return { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * u - 4 * peak * u * (1 - u), u }
  }
  function fly(a: Spot, b: Spot, tome: boolean) {
    from = a
    to = b
    mine = tome
    time = 0
    long = Math.max(0.95, 1.9 * 0.965 ** g.hits)
    // high enough to clear the net
    const u = 1 - (1 - (net - a.x) / (b.x - a.x)) ** (2 / 3)
    const straight = a.y + (b.y - a.y) * u
    peak = Math.max(between(70, 120), (straight - (floor - NET - 16)) / (4 * u * (1 - u)))
    if (!tome) he.goal = b.x + AHEAD
  }
  const serve = () => fly({ x: he.x - AHEAD, y: floor - HIGH }, { x: between(50, net - 60), y: floor }, true)
  serve()

  function step(dt: number) {
    const go = 460 * dt
    if (keys.has('ArrowLeft')) racket.x -= go
    if (keys.has('ArrowRight')) racket.x += go
    if (keys.has('ArrowUp')) racket.y -= go
    if (keys.has('ArrowDown')) racket.y += go
    racket.x = Math.min(net - 26, Math.max(18, racket.x))
    racket.y = Math.min(floor - 14, Math.max(24, racket.y))
    swing = Math.max(0, swing - dt * 5)
    he.swing = Math.max(0, he.swing - dt * 4)
    he.x += (he.goal - he.x) * (1 - Math.exp(-dt * 5))
    time += dt
    const s = at(Math.min(1, time / long))
    if (mine) {
      if (s.u > 0.4 && s.x < net - 6 && Math.hypot(s.x - racket.x, s.y - racket.y) < REACH) {
        g.hits++
        swing = 1
        fly({ x: s.x, y: s.y }, { x: between(net + 34, w - 64), y: floor - HIGH }, false)
      } else if (s.u >= 1) g.over = true
    } else if (s.u >= 1) {
      he.swing = 1
      fly({ x: s.x, y: s.y }, { x: between(34, net - 48), y: floor }, true)
      he.goal = w * 0.78
    }
  }
  function press(key: string, down: boolean) {
    if (!key.startsWith('Arrow')) return false
    if (down) keys.add(key)
    else keys.delete(key)
    return true
  }
  function point(x: number, y: number) {
    racket.x = x
    racket.y = y
  }

  function draw(pen: CanvasRenderingContext2D) {
    pen.fillStyle = PAPER
    pen.fillRect(0, 0, w, h)
    pen.textAlign = 'center'
    pen.fillStyle = '#1111111c'
    pen.font = serif(104)
    pen.fillText(String(g.hits), w / 2, 112)
    rect(pen, MINT, -4, floor, w + 8, FLOOR + 4)
    stroke(pen, [w * 0.06, floor + 14, w * 0.94, floor + 14], 2, WHITE)
    // net
    for (let y = floor - NET + 8; y < floor - 26; y += 9) stroke(pen, [net - 5, y, net + 5, y], 1.4)
    stroke(pen, [net, floor, net, floor - NET], 4)
    rect(pen, WHITE, net - 7, floor - NET - 3, 14, 7)

    const arm = 1.2 + he.swing * 0.7, turned = -0.6 - he.swing * 0.7, size = 0.62
    person(pen, he.x, floor + 3, { face: -1, stride: he.x / 9, arm })
    // the hand holds the handle, and the strings are where that puts them
    const palm = hand(he.x, floor + 3, -1, arm), far = GRIP * size
    bat(pen, palm.x + Math.sin(turned) * far, palm.y - Math.cos(turned) * far, turned, size, ORANGE)
    disc(pen, '#FFD9B8', palm.x, palm.y, 3.2)
    const s = at(Math.min(1, time / long)), next = at(Math.min(1, time / long + 0.02))
    const turn = Math.atan2(next.y - s.y, next.x - s.x)
    pen.save()
    pen.translate(s.x, Math.min(s.y, floor - 5))
    pen.rotate(turn)
    cut(pen, WHITE, () => { pen.moveTo(-1, -3); pen.lineTo(-17, -9); pen.lineTo(-17, 9); pen.lineTo(-1, 3); pen.closePath() })
    stroke(pen, [-2, 0, -17, 0], 1.4)
    disc(pen, YELLOW, 2, 0, 4.5)
    pen.restore()
    bat(pen, racket.x, racket.y, 0.5 - swing * 0.9, 1, '#FF5FA2')
  }
  return g
}

/** From the middle of the strings to the middle of the handle. */
const GRIP = 59
/** (x, y) is the middle of the strings. */
function bat(pen: CanvasRenderingContext2D, x: number, y: number, turn: number, size: number, color: string) {
  pen.save()
  pen.translate(x, y)
  pen.rotate(turn)
  pen.scale(size, size)
  stroke(pen, [0, 24, 0, 50], 4)
  stroke(pen, [0, 50, 0, 68], 9)
  stroke(pen, [0, 51, 0, 67], 5, color)
  cut(pen, '#ffffffb0', () => pen.ellipse(0, 0, 18, 24, 0, 0, Math.PI * 2), 0, 7)
  pen.beginPath()
  pen.ellipse(0, 0, 18, 24, 0, 0, Math.PI * 2)
  pen.lineWidth = 3
  pen.strokeStyle = color
  pen.stroke()
  for (const n of [-10, -5, 0, 5, 10]) {
    stroke(pen, [n, -19, n, 19], 0.9, INK)
    stroke(pen, [-14, n * 1.6, 14, n * 1.6], 0.9, INK)
  }
  pen.restore()
}
