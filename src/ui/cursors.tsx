import { useEffect } from 'react'
import { burst, calm, COLORS } from '../core/burst'

/** The arrow has an echo, the ball changes colour. Each tab picks one in the registry. */
export type CursorId = 'arrow' | 'ball'

const S = `stroke="#111" stroke-width="2.6" stroke-linejoin="round"`
const svg = (body: string, size = 36) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`)}`
const css = (image: string, x: number, y: number, fallback: string) => `url("${image}") ${x} ${y}, ${fallback}`

const arrow = (fill: string) => svg(`<path d="M7 7l23 12-11 3-5 10z" fill="#111" ${S}/><path d="M4 3l23 12-11 3-5 11z" fill="${fill}" ${S}/>`)
const ball = (fill: string) =>
  css(svg(`<circle cx="20" cy="20" r="11" fill="#111" ${S}/><circle cx="17" cy="17" r="11" fill="${fill}" ${S}/><circle cx="13.3" cy="13.3" r="2.2" fill="#fff"/>`), 17, 17, 'auto')

/** Over things that can be pressed the ball turns into a pom-pom: rounded hairs that all lean one way. */
function hairs(count: number, from: number, to: number, look: string, turn = 0) {
  const at = (angle: number, r: number) => `${(22 + Math.cos(angle) * r).toFixed(1)} ${(22 + Math.sin(angle) * r).toFixed(1)}`
  let path = ''
  for (let i = 0; i < count; i++) {
    const a = turn + (i * 2 * Math.PI) / count
    const end = to + ((i * 7) % 3) * 0.9 // not all equally long
    path += `M${at(a, from)}Q${at(a + 0.1, (from + end) / 2)} ${at(a + 0.26, end)}`
  }
  return `<path d="${path}" fill="none" stroke-linecap="round" ${look}/>`
}
const LIGHT = 'stroke="#fff" stroke-width="1.6" opacity=".75"'
const fluff = (fill: string) =>
  css(svg(
    hairs(26, 8, 17, 'stroke="#111" stroke-width="5"') + `<circle cx="22" cy="22" r="13.5" fill="${fill}"/>` +
    hairs(26, 8, 17, `stroke="${fill}" stroke-width="2.6"`) + hairs(12, 6, 12, LIGHT, 0.1) + hairs(6, 1, 5.5, LIGHT, 0.4), 44,
  ), 22, 22, 'pointer')
const BALLS = COLORS.map((c) => [ball(c), fluff(c)] as const)

const root = document.documentElement
function wear([normal, hot]: readonly [string, string]) {
  root.style.setProperty('--cur', normal)
  root.style.setProperty('--cur-hot', hot)
}

/** The next colour after every bit of road. */
function rollBall() {
  let color = 0, road = 0, changed = 0
  let last: { x: number; y: number } | null = null
  wear(BALLS[0])
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    if (last) road += Math.hypot(e.clientX - last.x, e.clientY - last.y)
    last = { x: e.clientX, y: e.clientY }
    if (road < 110 || e.timeStamp - changed < 140 || calm.matches) return
    road = 0
    changed = e.timeStamp
    wear(BALLS[++color % BALLS.length])
  }
  addEventListener('pointermove', move)
  return () => removeEventListener('pointermove', move)
}

/** Two pale copies float right behind the arrow and slowly settle under it. */
function echoArrow() {
  const COPIES = [0.32, 0.16], GAP = 13, LAZY = 130
  const image = arrow('#FF5FA2')
  wear([css(image, 4, 3, 'auto'), css(arrow('#FFD23F'), 4, 3, 'pointer')])
  const copy = new Image()
  copy.src = image
  const canvas = document.createElement('canvas')
  canvas.className = 'echo'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.append(canvas)
  const pen = canvas.getContext('2d')!
  let here = { x: 0, y: 0 }, spots: { x: number; y: number }[] = []
  let frame = 0, last = 0
  const fit = () => {
    canvas.width = innerWidth * devicePixelRatio
    canvas.height = innerHeight * devicePixelRatio
    pen.scale(devicePixelRatio, devicePixelRatio)
  }
  const draw = (now: number) => {
    const step = 1 - Math.exp(-Math.min(50, now - last) / LAZY)
    last = now
    let lead = here, far = 0
    for (const s of spots) {
      s.x += (lead.x - s.x) * step
      s.y += (lead.y - s.y) * step
      // Never further than a short gap behind the one in front, however fast the mouse goes.
      const gap = Math.hypot(lead.x - s.x, lead.y - s.y)
      if (gap > GAP) {
        s.x = lead.x - ((lead.x - s.x) * GAP) / gap
        s.y = lead.y - ((lead.y - s.y) * GAP) / gap
      }
      lead = s
      far = Math.max(far, Math.hypot(here.x - s.x, here.y - s.y))
    }
    pen.clearRect(0, 0, innerWidth, innerHeight)
    if (far < 1) return void (frame = 0)
    for (let n = spots.length - 1; n >= 0; n--) {
      pen.globalAlpha = COPIES[n]
      pen.drawImage(copy, spots[n].x - 4, spots[n].y - 3, 36, 36)
    }
    frame = requestAnimationFrame(draw)
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || calm.matches) return
    here = { x: e.clientX, y: e.clientY }
    if (!frame) {
      if (!spots.length) spots = COPIES.map(() => ({ ...here }))
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
  }
  fit()
  addEventListener('resize', fit)
  addEventListener('pointermove', move)
  return () => {
    removeEventListener('resize', fit)
    removeEventListener('pointermove', move)
    cancelAnimationFrame(frame)
    canvas.remove()
  }
}

/** Both use the browser's own cursor slot: no lag, and touch screens ignore it. */
export function useCursor(id: CursorId) {
  useEffect(() => (id === 'ball' ? rollBall() : echoArrow()), [id])
  useEffect(() => {
    const down = (e: PointerEvent) => e.pointerType === 'mouse' && burst(e.clientX, e.clientY)
    addEventListener('pointerdown', down)
    return () => removeEventListener('pointerdown', down)
  }, [])
}
