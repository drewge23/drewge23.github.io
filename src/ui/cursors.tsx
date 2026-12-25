import { useEffect } from 'react'
import { burst, calm, COLORS } from '../core/burst'

/** Both have an echo, and the ball changes colour. Each tab picks one in the registry. */
export type CursorId = 'arrow' | 'ball'

const S = `stroke="#111" stroke-width="2.6" stroke-linejoin="round"`
const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">${body}</svg>`)}`
const css = (image: string, x: number, y: number, fallback: string) => `url("${image}") ${x} ${y}, ${fallback}`

const arrow = (fill: string) => svg(`<path d="M7 7l23 12-11 3-5 10z" fill="#111" ${S}/><path d="M4 3l23 12-11 3-5 11z" fill="${fill}" ${S}/>`)
const ball = (fill: string) =>
  svg(`<circle cx="20" cy="20" r="11" fill="#111" ${S}/><circle cx="17" cy="17" r="11" fill="${fill}" ${S}/><circle cx="13.3" cy="13.3" r="2.2" fill="#fff"/>`)

const root = document.documentElement
/** `x` and `y` are the point of the picture that presses. */
function wear(normal: string, hot: string, x: number, y: number) {
  root.style.setProperty('--cur', css(normal, x, y, 'auto'))
  root.style.setProperty('--cur-hot', css(hot, x, y, 'pointer'))
}
function picture(src: string) {
  const image = new Image()
  image.src = src
  return image
}

/** The next colour after every bit of road; the echo takes it too. */
function rollBall() {
  const balls = COLORS.map((c) => picture(ball(c)))
  const put = (n: number) => wear(balls[n].src, balls[n].src, 17, 17)
  let color = 0, road = 0, changed = 0
  let last: { x: number; y: number } | null = null
  put(0)
  const stop = echo(() => balls[color], 17, 17)
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    if (last) road += Math.hypot(e.clientX - last.x, e.clientY - last.y)
    last = { x: e.clientX, y: e.clientY }
    if (road < 110 || e.timeStamp - changed < 140 || calm.matches) return
    road = 0
    changed = e.timeStamp
    color = (color + 1) % balls.length
    put(color)
  }
  addEventListener('pointermove', move)
  return () => {
    removeEventListener('pointermove', move)
    stop()
  }
}

function echoArrow() {
  const pink = picture(arrow('#FF5FA2'))
  wear(pink.src, arrow('#FFD23F'), 4, 3)
  return echo(() => pink, 4, 3)
}

/** Two pale copies float right behind the cursor and slowly settle under it. */
function echo(look: () => HTMLImageElement, x: number, y: number) {
  const COPIES = [0.32, 0.16], GAP = 13, LAZY = 130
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
      pen.drawImage(look(), spots[n].x - x, spots[n].y - y, 36, 36)
    }
    frame = requestAnimationFrame(draw)
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || calm.matches || (e.target as Element).closest?.('.no-cursor')) return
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
