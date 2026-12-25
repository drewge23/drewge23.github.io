/**
 * Just enough physics to throw and stack a handful of flat shapes: convex outlines, gravity,
 * friction, a floor and two walls. Pushes are worked out several times per small step, which keeps piles steady.
 */
export type Point = [number, number]
export type Body = {
  id: string
  x: number; y: number; a: number
  vx: number; vy: number; spin: number
  /** Outline around the centre of mass, clockwise on the screen. */
  shape: Point[]
  light: number; easy: number
}
type Touch = { a: Body; b: Body | null; x: number; y: number; nx: number; ny: number; deep: number; push: number; rub: number; bounce: number }

const STEP = 1 / 240, GRAVITY = 1900, FRICTION = 0.55

/** Moves an outline so that (0, 0) is its centre of mass; also returns where that was. */
export function centred(points: Point[]): { shape: Point[]; middle: Point; area: number; turn: number } {
  let area = 0, x = 0, y = 0
  points.forEach(([px, py], i) => {
    const [qx, qy] = points[(i + 1) % points.length]
    const c = px * qy - qx * py
    area += c / 2
    x += ((px + qx) * c) / 6
    y += ((py + qy) * c) / 6
  })
  const middle: Point = [x / area, y / area]
  let shape = points.map(([px, py]): Point => [px - middle[0], py - middle[1]])
  if (area < 0) shape = shape.reverse()
  let turn = 0
  shape.forEach(([px, py], i) => {
    const [qx, qy] = shape[(i + 1) % shape.length]
    turn += ((px * qy - qx * py) * (px * px + px * qx + qx * qx + py * py + py * qy + qy * qy)) / 12
  })
  return { shape, middle, area: Math.abs(area), turn }
}
export const round = (r: number, x = 0, y = 0, sides = 18): Point[] =>
  Array.from({ length: sides }, (_, i) => [x + r * Math.cos((i * 2 * Math.PI) / sides), y + r * Math.sin((i * 2 * Math.PI) / sides)])

export function body(id: string, shape: Point[], x: number, y: number): Body {
  const c = centred(shape)
  return { id, x, y, a: 0, vx: 0, vy: 0, spin: 0, shape: c.shape, light: 1 / c.area, easy: 1 / c.turn }
}

const corners = (b: Body): Point[] => {
  const c = Math.cos(b.a), s = Math.sin(b.a)
  return b.shape.map(([x, y]) => [b.x + x * c - y * s, b.y + x * s + y * c])
}

/** The side of `p` that `q` sticks into least; positive = they don't touch. */
function gap(p: Point[], q: Point[]) {
  let best = -Infinity, side = 0
  for (let i = 0; i < p.length; i++) {
    const [x, y] = p[i], [x2, y2] = p[(i + 1) % p.length]
    const l = Math.hypot(x2 - x, y2 - y), nx = (y2 - y) / l, ny = (x - x2) / l
    let least = Infinity
    for (const [a, b] of q) least = Math.min(least, (a - x) * nx + (b - y) * ny)
    if (least > best) { best = least; side = i }
  }
  return { best, side }
}

function touches(a: Body, b: Body, p: Point[], q: Point[]): Touch[] {
  const one = gap(p, q)
  if (one.best > 0) return []
  const two = gap(q, p)
  if (two.best > 0) return []
  const flip = two.best > one.best + 0.2
  const [ref, other, side] = flip ? [q, p, two.side] : [p, q, one.side]
  const [x, y] = ref[side], [x2, y2] = ref[(side + 1) % ref.length]
  const l = Math.hypot(x2 - x, y2 - y), tx = (x2 - x) / l, ty = (y2 - y) / l, nx = ty, ny = -tx
  // the side of the other shape that faces this one
  let facing = 0, most = Infinity
  other.forEach(([ox, oy], i) => {
    const [ox2, oy2] = other[(i + 1) % other.length]
    const d = ((oy2 - oy) * nx - (ox2 - ox) * ny) / Math.hypot(ox2 - ox, oy2 - oy)
    if (d < most) { most = d; facing = i }
  })
  let ends = [other[facing], other[(facing + 1) % other.length]]
  for (const [sign, limit] of [[1, 0], [-1, -l]] as const) {
    const d = ends.map(([ex, ey]) => sign * ((ex - x) * tx + (ey - y) * ty) - limit)
    if (d[0] < 0 && d[1] < 0) return []
    ends = ends.map((e, i): Point => {
      const o = 1 - i
      if (d[i] >= 0) return e
      const u = d[i] / (d[i] - d[o])
      return [e[0] + (ends[o][0] - e[0]) * u, e[1] + (ends[o][1] - e[1]) * u]
    })
  }
  return ends.flatMap(([ex, ey]) => {
    const deep = -((ex - x) * nx + (ey - y) * ny)
    // the push goes from a to b
    return deep < 0 ? [] : [{ a, b, x: ex, y: ey, nx: flip ? -nx : nx, ny: flip ? -ny : ny, deep, push: 0, rub: 0, bounce: 0 }]
  })
}

export function world(width: number, floor: number) {
  const w = {
    width, floor,
    bodies: [] as Body[],
    /** The one in the visitor's hand: which point of it, and where the hand is. */
    held: null as null | { body: Body; at: Point; x: number; y: number },
    /** Seconds since anything last moved. */
    still: 0,
    /** What rests on what: [upper, lower]; lower = null is the floor. */
    rests: [] as [Body, Body | null][],
    tick, tower,
  }
  let owed = 0

  const speed = (b: Body, x: number, y: number): Point => [b.vx - b.spin * (y - b.y), b.vy + b.spin * (x - b.x)]
  const kick = (b: Body, x: number, y: number, jx: number, jy: number) => {
    b.vx += jx * b.light
    b.vy += jy * b.light
    b.spin += ((x - b.x) * jy - (y - b.y) * jx) * b.easy
  }
  const give = (b: Body | null, x: number, y: number, nx: number, ny: number) => (b ? b.light + ((x - b.x) * ny - (y - b.y) * nx) ** 2 * b.easy : 0)

  function solve(t: Touch) {
    const { a, b, x, y, nx, ny } = t
    const apart = () => {
      const [ax, ay] = speed(a, x, y), [bx, by] = b ? speed(b, x, y) : [0, 0]
      return [bx - ax, by - ay]
    }
    const act = (j: number, dx: number, dy: number) => {
      kick(a, x, y, -j * dx, -j * dy)
      if (b) kick(b, x, y, j * dx, j * dy)
    }
    let [vx, vy] = apart()
    const lift = Math.max(t.bounce, Math.min(120, Math.max(0, t.deep - 0.4) * 24))
    let j = (lift - (vx * nx + vy * ny)) / (give(a, x, y, nx, ny) + give(b, x, y, nx, ny))
    const push = Math.max(0, t.push + j)
    j = push - t.push
    t.push = push
    act(j, nx, ny)
    ;[vx, vy] = apart()
    let r = -(vx * -ny + vy * nx) / (give(a, x, y, -ny, nx) + give(b, x, y, -ny, nx))
    const rub = Math.max(-FRICTION * t.push, Math.min(FRICTION * t.push, t.rub + r))
    r = rub - t.rub
    t.rub = rub
    act(r, -ny, nx)
  }

  function small() {
    const found: Touch[] = []
    const all = w.bodies.map(corners)
    w.bodies.forEach((b, i) => {
      for (const [x, y] of all[i])
        for (const [nx, ny, deep] of [[0, 1, y - w.floor], [-1, 0, -x], [1, 0, x - w.width]] as const)
          if (deep > 0) found.push({ a: b, b: null, x, y, nx, ny, deep, push: 0, rub: 0, bounce: 0 })
      for (let k = i + 1; k < w.bodies.length; k++) found.push(...touches(b, w.bodies[k], all[i], all[k]))
    })
    for (const b of w.bodies) if (b !== w.held?.body) b.vy += GRAVITY * STEP
    for (const t of found) {
      const [ax, ay] = speed(t.a, t.x, t.y), [bx, by] = t.b ? speed(t.b, t.x, t.y) : [0, 0]
      const meet = (bx - ax) * t.nx + (by - ay) * t.ny
      if (meet < -160) t.bounce = -meet * 0.22
    }
    for (let n = 0; n < 12; n++) {
      if (w.held) {
        const { body: b, at: [px, py], x, y } = w.held
        const c = Math.cos(b.a), s = Math.sin(b.a), gx = b.x + px * c - py * s, gy = b.y + px * s + py * c
        const [vx, vy] = speed(b, gx, gy)
        const pull = (d: number) => Math.max(-2600, Math.min(2600, d * 26))
        kick(b, gx, gy, (pull(x - gx) - vx) * 0.4 / give(b, gx, gy, 1, 0), 0)
        kick(b, gx, gy, 0, (pull(y - gy) - vy) * 0.4 / give(b, gx, gy, 0, 1))
      }
      for (const t of found) solve(t)
    }
    if (w.held) {
      // in the hand a shape turns itself upright, so that it can be put down flat
      const b = w.held.body
      b.spin -= (Math.atan2(Math.sin(b.a), Math.cos(b.a)) * 180 + b.spin * 24) * STEP
    }
    let lively = !!w.held
    for (const b of w.bodies) {
      b.vx *= 0.9995
      b.spin *= 0.998
      b.x += b.vx * STEP
      b.y += b.vy * STEP
      b.a += b.spin * STEP
      if (Math.hypot(b.vx, b.vy) > 9 || Math.abs(b.spin) > 0.12) lively = true
    }
    w.still = lively ? 0 : w.still + STEP
    w.rests = found.flatMap(({ a, b, ny }): [Body, Body | null][] =>
      !b ? (ny > 0.5 ? [[a, null]] : []) : Math.abs(ny) < 0.35 ? [] : a.y < b.y ? [[a, b]] : [[b, a]])
  }
  function tick(seconds: number) {
    owed += Math.min(0.05, seconds)
    for (; owed >= STEP; owed -= STEP) small()
  }
  /** Floors of the highest pile, counting from the ground. */
  function tower() {
    const height = new Map<Body, number>()
    for (const b of [...w.bodies].sort((p, q) => q.y - p.y)) {
      const under = w.rests.filter(([up]) => up === b).map(([, low]) => (low ? height.get(low) ?? 0 : 0))
      if (under.length) height.set(b, 1 + Math.max(...under))
    }
    return Math.max(0, ...height.values())
  }
  return w
}
