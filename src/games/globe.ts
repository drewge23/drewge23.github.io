import { LAKES, LAND, PLACES, flagOf } from './earth.ts'
import { BLUE, disc, INK, PAPER, stroke, WHITE, YELLOW } from './draw.ts'

type V = [number, number, number]
const RAD = Math.PI / 180
const unit = (lon: number, lat: number): V => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)]
/** Outlines on the unit ball; long sides get points in between, so they follow its curve. */
const ball = (rings: number[][]): V[][] =>
  rings.map((ring) => {
    const out: V[] = []
    for (let i = 0; i < ring.length; i += 2) {
      const [x, y, x2, y2] = [ring[i], ring[i + 1], ring[(i + 2) % ring.length], ring[(i + 3) % ring.length]]
      const parts = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x), Math.abs(y2 - y)) / 4))
      for (let n = 0; n < parts; n++) out.push(unit(x + ((x2 - x) * n) / parts, y + ((y2 - y) * n) / parts))
    }
    return out
  })
const land = ball(LAND), lakes = ball(LAKES)
const grid: V[][] = [
  ...[-60, -30, 0, 30, 60].map((lat) => Array.from({ length: 73 }, (_, i) => unit(i * 5, lat))),
  ...Array.from({ length: 12 }, (_, m) => Array.from({ length: 33 }, (_, i) => unit(m * 30, -80 + i * 5))),
]

export type View = { lon: number; lat: number }
export function turned([x, y, z]: V, { lon, lat }: View): V {
  const a = lon * RAD, p = lat * RAD
  const x1 = x * Math.cos(a) - z * Math.sin(a), z1 = x * Math.sin(a) + z * Math.cos(a)
  return [x1, y * Math.cos(p) - z1 * Math.sin(p), y * Math.sin(p) + z1 * Math.cos(p)]
}
/** The flag of a country: where it is on the picture, and whether it is on this side. */
export function pin(code: string, view: View, size: number, high = 0.17) {
  const [x, y, z] = turned(unit(...PLACES[code]), view)
  const r = size * 0.39
  return { x: size / 2 + x * r * (1 + high), y: size / 2 - y * r * (1 + high), foot: { x: size / 2 + x * r, y: size / 2 - y * r }, z }
}

/** Emoji sit a little off centre in their own box, differently on every system, so each flag is drawn once and trimmed to what can be seen. */
const trimmed = new Map<string, HTMLCanvasElement | null>()
const EM = 64
function flagArt(code: string) {
  const known = trimmed.get(code)
  if (known !== undefined) return known
  const make = (w: number, h: number) => {
    const el = Object.assign(document.createElement('canvas'), { width: w, height: h })
    return [el, el.getContext('2d', { willReadFrequently: true })!] as const
  }
  const wide = EM * 3, [sheet, pen] = make(wide, wide)
  pen.font = `${EM}px "Rubik Variable", sans-serif`
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(flagOf(code), wide / 2, wide / 2)
  const { data } = pen.getImageData(0, 0, wide, wide)
  let [left, top, right, bottom] = [wide, wide, -1, -1]
  for (let i = 0; i < wide * wide; i++) {
    if (data[i * 4 + 3] < 40) continue
    const x = i % wide, y = Math.floor(i / wide)
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y)
  }
  let art: HTMLCanvasElement | null = null
  if (right >= 0) {
    const [el, to] = make(right - left + 1, bottom - top + 1)
    to.drawImage(sheet, -left, -top)
    art = el
  }
  trimmed.set(code, art)
  return art
}

/** How big a bubble is: a little bigger with every story and picture from there, up to a point. */
export const bubble = (things: number, picked: boolean) => 11 + Math.min(9, Math.max(0, things - 1) * 2.2) + (picked ? 4 : 0)

/** `routes`: countries in the order they were visited. `things`: how much there is about each country. */
export function drawGlobe(pen: CanvasRenderingContext2D, size: number, view: View, codes: string[], routes: string[][], picked: string | null, opened: Set<string>, things: Record<string, number>) {
  const r = size * 0.39, c = size / 2
  const flat = ([x, y]: V, high: number) => [c + x * r * high, c - y * r * high] as const
  pen.clearRect(0, 0, size, size)
  disc(pen, BLUE, c, c, r, 7)

  pen.save()
  pen.beginPath()
  pen.arc(c, c, r, 0, Math.PI * 2)
  pen.clip()
  pen.strokeStyle = '#ffffff55'
  pen.lineWidth = 1
  for (const l of grid) {
    pen.beginPath()
    let down = false
    for (const v of l) {
      const p = turned(v, view)
      if (p[2] < 0) { down = false; continue }
      const [x, y] = flat(p, 1)
      if (down) pen.lineTo(x, y)
      else pen.moveTo(x, y)
      down = true
    }
    pen.stroke()
  }
  pen.restore()

  // What is behind the edge is pulled onto it, so an outline that goes around the ball stays closed.
  const trace = (ring: V[], high: number) => {
    const points = ring.map((v) => turned(v, view))
    if (points.every((p) => p[2] < 0)) return false
    pen.beginPath()
    for (const [x, y, z] of points) {
      const l = z < 0 ? Math.hypot(x, y) || 1 : 1
      pen.lineTo(...flat([x / l, y / l, 0], high))
    }
    pen.closePath()
    return true
  }
  // thick paper: a few black layers, then the coloured top
  pen.fillStyle = pen.strokeStyle = INK
  pen.lineWidth = 2
  for (const high of [1, 1.012, 1.024]) for (const ring of land) if (trace(ring, high)) { pen.fill(); pen.stroke() }
  for (const [rings, fill] of [[land, PAPER], [lakes, BLUE]] as const) {
    for (const ring of rings) if (trace(ring, 1.036)) { pen.fillStyle = fill; pen.fill(); pen.lineWidth = 1.4; pen.stroke() }
  }

  pen.setLineDash([1, 7])
  for (const route of routes)
    route.slice(1).forEach((to, i) => {
      const a = unit(...PLACES[route[i]]), b = unit(...PLACES[to])
      let line: number[] = []
      for (let n = 0; n <= 16; n++) {
        const u = n / 16, m: V = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]
        const l = Math.hypot(...m), p = turned([m[0] / l, m[1] / l, m[2] / l], view)
        if (p[2] < 0) { if (line.length > 2) stroke(pen, line, 3); line = []; continue }
        line.push(...flat(p, 1.04 + Math.sin(u * Math.PI) * 0.06))
      }
      if (line.length > 2) stroke(pen, line, 3)
    })
  pen.setLineDash([])

  const pins = codes.map((code) => ({ code, ...pin(code, view, size, code === picked ? 0.24 : 0.17) })).filter((p) => p.z > 0.02)
  pins.sort((a, b) => Number(a.code === picked) - Number(b.code === picked) || a.z - b.z)
  pen.imageSmoothingQuality = 'high'
  for (const p of pins) {
    const big = bubble(things[p.code] ?? 1, p.code === picked)
    stroke(pen, [p.foot.x, p.foot.y, p.x, p.y], 3)
    disc(pen, p.code === picked ? YELLOW : opened.has(p.code) ? PAPER : WHITE, p.x, p.y, big, 2)
    const art = flagArt(p.code)
    if (!art) continue
    const k = (big * 1.25) / EM, w = art.width * k, h = art.height * k
    pen.drawImage(art, p.x - w / 2, p.y - h / 2, w, h)
  }
}
