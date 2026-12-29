/** Cut-paper drawing for the games: flat colours, black outlines, hard shadows. */
export const INK = '#111', PAPER = '#fff1dc', WHITE = '#fff'
export const PINK = '#FF5FA2', YELLOW = '#FFD23F', MINT = '#3DDC97', BLUE = '#4D6BFE', PURPLE = '#B38CFF', ORANGE = '#FF7A45'
type Pen = CanvasRenderingContext2D

export const serif = (size: number, weight = 700) => `${weight} ${size}px "Source Serif 4 Variable", "Frank Ruhl Libre Variable", Georgia, serif`
export const sans = (size: number, weight = 500) => `${weight} ${size}px "Rubik Variable", system-ui, sans-serif`

/** Fills and outlines whatever `path` draws; with a shadow, once more in black underneath. */
export function cut(pen: Pen, fill: string, path: () => void, shadow = 0, line = 2) {
  if (shadow) {
    pen.save()
    pen.translate(shadow, shadow)
    pen.beginPath()
    path()
    pen.fillStyle = pen.strokeStyle = INK
    pen.lineWidth = line
    pen.fill()
    pen.stroke()
    pen.restore()
  }
  pen.beginPath()
  path()
  pen.fillStyle = fill
  pen.fill()
  pen.strokeStyle = INK
  pen.lineWidth = line
  pen.stroke()
}
export const rect = (pen: Pen, fill: string, x: number, y: number, w: number, h: number, shadow = 0) => cut(pen, fill, () => pen.rect(x, y, w, h), shadow)
export const disc = (pen: Pen, fill: string, x: number, y: number, r: number, shadow = 0) => cut(pen, fill, () => pen.arc(x, y, r, 0, Math.PI * 2), shadow)
export function stroke(pen: Pen, points: number[], width = 2, color = INK) {
  pen.beginPath()
  for (let i = 0; i < points.length; i += 2) pen.lineTo(points[i], points[i + 1])
  pen.lineWidth = width
  pen.strokeStyle = color
  pen.stroke()
}

/** Breaks text into at most `lines` lines; the last one ends in "…" if something is left. */
export function wrap(pen: Pen, text: string, width: number, lines: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? line + ' ' + word : word
    if (line && pen.measureText(next).width > width) { out.push(line); line = word } else line = next
  }
  out.push(line)
  if (out.length > lines) out.splice(lines - 1, out.length, out.slice(lines - 1).join(' '))
  return out.map((s) => {
    if (pen.measureText(s).width <= width) return s
    const letters = [...s]
    while (letters.length && pen.measureText(letters.join('') + '…').width > width) letters.pop()
    return letters.join('') + '…'
  })
}

/** Where the front hand of `person` is. `arm`: 0 = down, 1 = straight ahead, 2 = up. */
export function hand(x: number, y: number, face: number, arm: number) {
  const a = Math.PI / 2 - (arm * Math.PI) / 2
  return { x: x + face * (4 + Math.cos(a) * 13), y: y - 31 + Math.sin(a) * 13 }
}

/** A small Andrei. (x, y) is the point between the feet; about 58 px tall. */
export function person(pen: Pen, x: number, y: number, { face = 1, stride = 0, air = false, arm = 0.5 }: { face?: number; stride?: number; air?: boolean; arm?: number } = {}) {
  pen.save()
  pen.translate(x, y)
  pen.scale(face, 1)
  const swing = air ? 0.9 : Math.sin(stride)
  for (const side of [-1, 1]) {
    const foot = swing * side * 9
    stroke(pen, [side * 3, -19, side * 3 + foot * 0.6, -9, side * 3 + foot, -2 - (air ? 4 : Math.max(0, Math.cos(stride) * side) * 4), side * 3 + foot + 4, -2 - (air ? 4 : 0)], 6)
  }
  stroke(pen, [-7, -32, -12, -26 + swing * 3, -9, -20], 5)
  cut(pen, '#EADFA8', () => pen.roundRect(-9, -37, 18, 20, 5))
  const palm = hand(0, 0, 1, arm)
  stroke(pen, [4, -31, palm.x, palm.y], 7)
  stroke(pen, [4, -31, palm.x, palm.y], 3, '#FFD9B8')
  disc(pen, '#FFD9B8', 1, -46, 10)
  pen.fillStyle = '#2A201C'
  for (const [cx, cy, r] of [[-8, -50, 5], [-7, -44, 4], [-4, -56, 5.5], [2, -58, 5.5], [8, -55, 4.5]]) {
    pen.beginPath()
    pen.arc(cx, cy, r, 0, Math.PI * 2)
    pen.fill()
  }
  pen.fillStyle = INK
  for (const ex of [3, 8]) { pen.beginPath(); pen.arc(ex, -47, 1.3, 0, Math.PI * 2); pen.fill() }
  pen.beginPath()
  pen.arc(5, -43.5, 3, 0.2, Math.PI - 0.4)
  pen.lineWidth = 1.6
  pen.strokeStyle = INK
  pen.stroke()
  pen.restore()
}
