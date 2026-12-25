import { BLUE, cut, disc, INK, MINT, ORANGE, person, PINK, PURPLE, rect, sans, serif, stroke, WHITE, wrap, YELLOW } from './draw.ts'

/** A run through the timeline: one platform for every dated thing on it, oldest first. */
export type Stop = { title: string; years: string; color: string; scene: 'work' | 'education' | 'records' | 'volunteering' | 'other' }
type Ground = { x: number; y: number; w: number; stop?: number; float?: boolean; swing?: number }
type Block = { x: number; y: number; w: number; h: number }
export type Level = { ground: Ground[]; blocks: Block[]; springs: { x: number; y: number }[]; cups: { x: number; y: number }[]; width: number }

export const GRAVITY = 1900, RUN = 235, JUMP = 670, BOUNCE = 900
const STOP_W = 250, START_W = 220

/** Heights are measured up from the ground. Between two stops there is one small obstacle; they take turns. */
export function build(stops: number): Level {
  const l: Level = { ground: [{ x: 0, y: 0, w: START_W }], blocks: [], springs: [], cups: [], width: 0 }
  let x = START_W
  const flat = (w: number) => { l.ground.push({ x, y: 0, w }); x += w }
  const float = (w: number, y: number, swing?: number) => { l.ground.push({ x, y, w, float: true, swing }); x += w }
  const cup = (dx: number, y: number) => l.cups.push({ x: x + dx, y })
  const between = [
    () => { cup(45, 86); x += 90; flat(110); cup(50, 96); x += 100 },
    () => { x += 45; cup(62, 84); float(124, 48); x += 55; cup(62, 134); float(124, 98); x += 60; cup(62, 84); float(124, 48); x += 45 },
    () => { flat(100); l.blocks.push({ x: x - 34, y: 0, w: 34, h: 32 }); flat(130); cup(-65, 60); l.blocks.push({ x: x - 44, y: 0, w: 44, h: 54 }); cup(-22, 100); flat(90) },
    () => { x += 105; cup(62, 60); float(124, 10, 58); x += 105 },
    () => { x += 60; flat(130); l.springs.push({ x: x - 34, y: 0 }); x += 45; cup(30, 190); cup(90, 190); float(120, 146); x += 60 },
  ]
  for (let i = 0; i < stops; i++) {
    between[i % between.length]()
    l.ground.push({ x, y: 0, w: STOP_W, stop: i })
    x += STOP_W
  }
  l.width = x
  return l
}

export function run(w: number, h: number, stops: Stop[], reached: (stop: number) => void, now: string) {
  const base = h - 58
  const level = build(stops.length)
  const keys = new Set<string>()
  const me = { x: 70, y: 0, vx: 0, vy: 0, face: 1, stride: 0, on: level.ground[0] as Ground | null }
  const seen = new Set<number>(), got = new Set<number>()
  let clock = 0, view = 0, late = 0, wish = 0, safe = level.ground[0], falls = 0, squash = 0, sprung = false
  const g = { over: false, me, level, seen, get time() { return clock }, get cups() { return got.size }, get falls() { return falls }, all: level.cups.length, step, draw, press }

  const left = (p: Ground) => p.x + (p.swing ? Math.sin(clock * 1.3) * p.swing : 0)
  const has = (...names: string[]) => names.some((k) => keys.has(k))

  function step(dt: number) {
    const before = me.on && left(me.on)
    clock += dt
    // a moving platform takes its passenger along
    if (me.on && before !== null) me.x += left(me.on) - before
    const way = (has('ArrowRight', 'KeyD') ? 1 : 0) - (has('ArrowLeft', 'KeyA') ? 1 : 0)
    me.vx += (way * RUN - me.vx) * (1 - Math.exp(-dt * (me.on ? 14 : 8)))
    if (way) me.face = way
    late = me.on ? 0.09 : late - dt
    wish -= dt
    if (wish > 0 && late > 0) {
      me.vy = JUMP
      sprung = false
      me.on = null
      late = wish = 0
    }
    // letting go early makes a smaller jump
    if (!sprung && me.vy > 260 && !has('Space', 'ArrowUp', 'KeyW')) me.vy -= 3600 * dt
    me.vy -= GRAVITY * dt
    const oldX = me.x, oldY = me.y
    me.x = Math.max(12, Math.min(level.width - 12, me.x + me.vx * dt))
    me.y += me.vy * dt
    for (const b of level.blocks) {
      const inside = me.x > b.x - 10 && me.x < b.x + b.w + 10
      if (!inside || me.y >= b.y + b.h) continue
      if (oldY >= b.y + b.h - 1) continue // lands on it, below
      me.x = oldX <= b.x + b.w / 2 ? b.x - 10 : b.x + b.w + 10
      me.vx = 0
    }
    me.on = null
    if (me.vy <= 0) {
      const tops: Ground[] = [...level.ground, ...level.blocks.map((b) => ({ x: b.x, y: b.y + b.h, w: b.w }))]
      for (const p of tops) {
        const x = left(p)
        if (me.x < x - 7 || me.x > x + p.w + 7 || oldY < p.y - 1 || me.y > p.y) continue
        if (me.vy < -300) squash = 1
        me.y = p.y
        me.vy = 0
        me.on = p
        break
      }
    }
    squash = Math.max(0, squash - dt * 6)
    me.stride = me.on ? me.stride + Math.abs(me.vx) * dt * 0.09 : me.stride
    if (me.on && Math.abs(me.vx) < 12) me.stride = 0
    for (const s of level.springs)
      if (me.on && Math.abs(me.x - s.x) < 16 && Math.abs(me.y - s.y) < 2) { me.vy = BOUNCE; me.on = null; late = 0; sprung = true }
    level.cups.forEach((c, i) => { if (Math.abs(c.x - me.x) < 24 && Math.abs(c.y - (me.y + 26)) < 40) got.add(i) })

    if (me.on && !me.on.float && level.ground.includes(me.on)) safe = me.on
    const stop = me.on?.stop
    if (stop !== undefined && !seen.has(stop)) { seen.add(stop); reached(stop) }
    if (stop === stops.length - 1 && me.x > me.on!.x + STOP_W - 60) g.over = true
    if (me.y < -h) {
      falls++
      Object.assign(me, { x: safe.x + Math.min(40, safe.w / 2), y: 4, vx: 0, vy: 0, on: null })
    }
    const goal = Math.max(0, Math.min(level.width - w, me.x - w * 0.36))
    view += (goal - view) * (1 - Math.exp(-dt * 7))
  }

  function press(key: string, down: boolean) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW'].includes(key)) return false
    if (down && !keys.has(key) && ['Space', 'ArrowUp', 'KeyW'].includes(key)) wish = 0.12
    if (down) keys.add(key)
    else keys.delete(key)
    return true
  }

  function draw(pen: CanvasRenderingContext2D) {
    pen.fillStyle = WHITE
    pen.fillRect(0, 0, w, h)
    // far shapes, slower than the ground
    pen.save()
    pen.globalAlpha = 0.28
    for (let i = 0; i < level.width / 260 + 3; i++) {
      const x = i * 260 - view * 0.35 + 60, y = 44 + ((i * 53) % 70)
      if (x < -80 || x > w + 80) continue
      if (i % 4 === 0) disc(pen, YELLOW, x, y, 20)
      else if (i % 4 === 1) stroke(pen, [x - 36, y + 8, x - 18, y - 8, x, y + 8, x + 18, y - 8, x + 36, y + 8], 5, BLUE)
      else if (i % 4 === 2) cut(pen, PINK, () => { pen.moveTo(x, y - 20); pen.lineTo(x + 22, y + 16); pen.lineTo(x - 22, y + 16); pen.closePath() })
      else cut(pen, MINT, () => { pen.arc(x, y + 8, 22, Math.PI, 0); pen.closePath() })
    }
    pen.restore()
    pen.save()
    pen.translate(-Math.round(view), base)
    for (const p of level.ground) {
      const x = left(p)
      if (x > view + w + 40 || x + p.w < view - 40) continue
      if (p.float) { rect(pen, p.swing ? PURPLE : ORANGE, x, -p.y, p.w, 14, 3); continue }
      const s = p.stop === undefined ? null : stops[p.stop]
      if (s) sign(pen, s, x, seen.has(p.stop!))
      cut(pen, s?.color ?? '#FFF1DC', () => pen.rect(x, 0, p.w, 90))
      if (s) {
        pen.fillStyle = INK
        pen.font = serif(21)
        pen.textAlign = 'center'
        pen.fillText(s.years, x + p.w / 2, 35)
      }
      if (p.stop === stops.length - 1) flag(pen, x + p.w - 34, now)
    }
    for (const b of level.blocks) rect(pen, BLUE, b.x, -b.y - b.h, b.w, b.h)
    for (const s of level.springs) {
      stroke(pen, [s.x - 10, 0, s.x + 10, -4, s.x - 10, -8, s.x + 10, -12], 3)
      rect(pen, PINK, s.x - 15, -s.y - 19, 30, 6)
    }
    level.cups.forEach((c, i) => !got.has(i) && coffee(pen, c.x, -c.y + Math.sin(clock * 3 + i) * 3))
    pen.save()
    pen.translate(me.x, -me.y)
    pen.scale(1 + squash * 0.12, 1 - squash * 0.12)
    person(pen, 0, 0, { face: me.face, stride: me.stride, air: !me.on, arm: me.on ? 0.35 : 1.5 })
    pen.restore()
    pen.restore()
    coffee(pen, 24, 28)
    pen.fillStyle = INK
    pen.font = sans(15)
    pen.textAlign = 'left'
    pen.fillText(`${got.size}/${level.cups.length}`, 42, 31)
  }
  return g
}

function coffee(pen: CanvasRenderingContext2D, x: number, y: number) {
  cut(pen, WHITE, () => pen.arc(x + 9, y, 5, -1.4, 1.4))
  cut(pen, '#B08A5A', () => { pen.moveTo(x - 9, y - 7); pen.lineTo(x + 9, y - 7); pen.lineTo(x + 6, y + 8); pen.lineTo(x - 6, y + 8); pen.closePath() })
}
function flag(pen: CanvasRenderingContext2D, x: number, text: string) {
  stroke(pen, [x, 0, x, -118], 4)
  pen.font = serif(16)
  const w = pen.measureText(text).width + 18
  rect(pen, PINK, x - w, -118, w, 28, 3)
  pen.fillStyle = INK
  pen.textAlign = 'center'
  pen.fillText(text, x - w / 2, -98)
}

/** The board with the title, and behind it something that says what kind of time it was. */
function sign(pen: CanvasRenderingContext2D, s: Stop, x: number, seen: boolean) {
  pen.save()
  pen.translate(x + 168, 0)
  pen.globalAlpha = 0.9
  if (s.scene === 'education') {
    cut(pen, WHITE, () => { pen.moveTo(-52, -66); pen.lineTo(0, -96); pen.lineTo(52, -66); pen.closePath() })
    for (const c of [-40, -16, 8, 32]) rect(pen, WHITE, c, -66, 9, 60)
    rect(pen, WHITE, -52, -6, 104, 6)
  } else if (s.scene === 'work') {
    rect(pen, WHITE, -44, -84, 74, 48)
    stroke(pen, [-32, -70, -22, -62, -32, -54], 3, BLUE)
    stroke(pen, [-14, -54, 10, -54], 3, PINK)
    rect(pen, '#FFF1DC', -58, -30, 112, 7)
    stroke(pen, [-7, -36, -7, -30], 5)
    stroke(pen, [-48, -23, -48, 0], 4)
    stroke(pen, [44, -23, 44, 0], 4)
  } else if (s.scene === 'other') {
    for (const [dy, dw] of [[0, 104], [-30, 78], [-58, 52]]) {
      cut(pen, PINK, () => { pen.moveTo(-dw / 2 - 8, dy - 22); pen.quadraticCurveTo(0, dy - 34, dw / 2 + 8, dy - 22); pen.lineTo(dw / 2 - 6, dy - 32); pen.lineTo(-dw / 2 + 6, dy - 32); pen.closePath() })
      rect(pen, WHITE, -dw / 2 + 10, dy - 20, dw - 20, 20)
    }
  } else if (s.scene === 'records') {
    cut(pen, YELLOW, () => { pen.moveTo(-26, -88); pen.lineTo(26, -88); pen.quadraticCurveTo(24, -44, 0, -40); pen.quadraticCurveTo(-24, -44, -26, -88) })
    stroke(pen, [0, -40, 0, -16], 7)
    rect(pen, YELLOW, -22, -16, 44, 16)
  } else {
    disc(pen, ORANGE, 0, -30, 17)
    for (const [cx, cy] of [[-24, -50], [-8, -64], [10, -64], [26, -50]]) disc(pen, ORANGE, cx, cy, 8)
  }
  pen.restore()
  pen.font = serif(15, 650)
  const lines = wrap(pen, s.title, 128, 3), wide = Math.max(...lines.map((t) => pen.measureText(t).width)) + 20, tall = lines.length * 18 + 12
  stroke(pen, [x + 20 + wide / 2, 0, x + 20 + wide / 2, -70], 4)
  rect(pen, seen ? YELLOW : WHITE, x + 20, -70 - tall, wide, tall, 3)
  pen.fillStyle = INK
  pen.textAlign = 'center'
  lines.forEach((t, i) => pen.fillText(t, x + 20 + wide / 2, -70 - tall + 21 + i * 18))
}
