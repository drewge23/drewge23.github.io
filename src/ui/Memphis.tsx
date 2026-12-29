import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { burst } from '../core/burst'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { usePath } from '../core/router'
import { body, centred, round, world, type Body, type Point } from '../games/physics.ts'

const line = { stroke: '#111', strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const wave = 'M8 26q14-32 28 0t28 0 28 0 28 0 28 0 28 0'
const zig = 'M8 38l24-26 24 26 24-26 24 26 24-26 24 26'

/** The to-do app's background shapes, now loose. x/y in % of the page area. */
const SHAPES = [
  { id: 'sun', x: 95, y: 24, w: 74, box: '0 0 110 110', art: <><circle cx="58" cy="58" r="46" fill="#111" /><circle cx="51" cy="51" r="46" fill="#FFD23F" {...line} /></> },
  { id: 'wave', x: 7, y: 9, w: 112, box: '0 0 186 52', art: <><path d={wave} fill="none" stroke="#111" strokeWidth="9" strokeLinecap="round" transform="translate(4 4)" /><path d={wave} fill="none" stroke="#4D6BFE" strokeWidth="9" strokeLinecap="round" /></> },
  { id: 'triangle', x: 5, y: 46, w: 58, box: '0 0 100 100', art: <><path d="M54 16l38 74H12z" fill="#111" /><path d="M48 8l38 74H8z" fill="#FF5FA2" {...line} /></> },
  { id: 'ring', x: 92, y: 7, w: 40, box: '0 0 70 70', art: <circle cx="35" cy="35" r="26" fill="none" stroke="#FF7A45" strokeWidth="9" /> },
  { id: 'dot', x: 94, y: 62, w: 42, box: '0 0 70 70', art: <><circle cx="38" cy="38" r="27" fill="#111" /><circle cx="32" cy="32" r="27" fill="#3DDC97" {...line} /></> },
  { id: 'zigzag', x: 7, y: 84, w: 104, box: '0 0 164 50', art: <path d={zig} fill="none" stroke="#111" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /> },
  { id: 'half', x: 93, y: 95, w: 92, box: '0 0 150 84', art: <><path d="M12 82a66 66 0 01132 0z" fill="#111" /><path d="M5 76a66 66 0 01132 0z" fill="#4D6BFE" {...line} /></> },
  { id: 'plus', x: 50, y: 97, w: 36, box: '0 0 60 60', art: <path d="M30 8v44M8 30h44" stroke="#FF5FA2" strokeWidth="10" strokeLinecap="round" /> },
]

/** What each shape bumps into others with, in the units of its drawing. */
const SOLID: Record<string, Point[]> = {
  sun: round(48, 53, 53),
  wave: [[5, 8], [184, 8], [184, 46], [5, 46]],
  triangle: [[48, 5], [91, 88], [5, 88]],
  ring: round(30.5, 35, 35),
  dot: round(29, 34, 34),
  zigzag: [[4, 7], [156, 7], [156, 43], [4, 43]],
  half: [...round(68, 72, 77, 24).slice(12), [142, 82], [4, 82]],
  plus: [[24, 3], [36, 3], [57, 24], [57, 36], [36, 57], [24, 57], [3, 36], [3, 24]],
}
const solidOf = (id: string) => {
  const s = SHAPES.find((x) => x.id === id)!, [, , w, h] = s.box.split(' ').map(Number), k = s.w / w
  const shape = SOLID[id].map(([x, y]): Point => [x * k, y * k])
  return { shape, middle: centred(shape).middle, w: s.w, h: h * k }
}

/** Loose shapes: a click pokes them, dragging picks them up, and then they fall to the bottom of the window. */
export function Memphis() {
  const { t } = useI18n()
  const { award } = useProgress()
  const path = usePath()
  const turns = useRef<Record<string, number>>({})
  const all = useRef<Record<string, HTMLButtonElement | null>>({})
  const sim = useRef<ReturnType<typeof world> | null>(null)
  const frame = useRef(0)
  /** The pointer that is down on a shape; `far` = it has moved, so this is not a click. */
  const hand = useRef<{ id: string; x: number; y: number; far: boolean } | null>(null)
  const [loose, setLoose] = useState(false)

  const show = (b: Body) => {
    const el = all.current[b.id]!, { middle: [mx, my] } = solidOf(b.id)
    el.style.transformOrigin = `${mx}px ${my}px`
    el.style.transform = `translate(${b.x - mx}px, ${b.y - my}px) rotate(${b.a}rad)`
  }
  const wake = () => {
    const w = sim.current
    if (!w) return
    w.still = 0
    if (frame.current) return
    let last = performance.now()
    const loop = (now: number) => {
      w.tick((now - last) / 1000)
      last = now
      w.bodies.forEach(show)
      if (!w.held && w.still > 0.3 && w.tower() >= 3) award('stack')
      // at rest nothing is worked out any more, until the next touch
      frame.current = w.still > 0.7 ? 0 : requestAnimationFrame(loop)
    }
    frame.current = requestAnimationFrame(loop)
  }
  const size = () => ({ width: document.documentElement.clientWidth, floor: innerHeight })

  const pickUp = (id: string, x: number, y: number) => {
    const w = (sim.current ??= world(size().width, size().floor))
    let b = w.bodies.find((o) => o.id === id)
    if (!b) {
      const el = all.current[id]!, svg = el.firstElementChild as SVGElement, r = svg.getBoundingClientRect(), s = solidOf(id)
      // it may have been poked before: goes on from the angle it is at
      const a = (((turns.current[id] ?? 0) * 135) % 360) * (Math.PI / 180), dx = s.middle[0] - s.w / 2, dy = s.middle[1] - s.h / 2
      b = body(id, s.shape, r.left + r.width / 2 + dx * Math.cos(a) - dy * Math.sin(a), r.top + r.height / 2 + dx * Math.sin(a) + dy * Math.cos(a))
      b.a = a
      w.bodies.push(b)
      turns.current[id] = 0
      Object.assign(svg.style, { transition: 'none', rotate: '0deg', translate: '0 0' })
      Object.assign(el.style, { position: 'fixed', left: '0', top: '0' })
      setLoose(true)
    }
    const c = Math.cos(-b.a), s = Math.sin(-b.a), dx = x - b.x, dy = y - b.y
    w.held = { body: b, at: [dx * c - dy * s, dx * s + dy * c], x, y }
    all.current[id]!.classList.add('held')
    wake()
  }
  const tidy = () => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    sim.current = null
    for (const el of Object.values(all.current)) {
      if (!el) continue
      Object.assign(el.style, { position: '', left: '', top: '', transform: '', transformOrigin: '' })
      ;(el.firstElementChild as SVGElement).style.transition = ''
    }
    setLoose(false)
  }

  useEffect(() => {
    const fit = () => { if (sim.current) { Object.assign(sim.current, size()); wake() } }
    addEventListener('resize', fit)
    return () => { removeEventListener('resize', fit); cancelAnimationFrame(frame.current); frame.current = 0 }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // every tab starts tidy
  useEffect(() => { if (sim.current) tidy() }, [path]) // eslint-disable-line react-hooks/exhaustive-deps

  const poke = (id: string) => (e: MouseEvent<HTMLButtonElement>) => {
    if (hand.current?.far) return void (hand.current = null)
    const b = sim.current?.bodies.find((o) => o.id === id)
    if (b) {
      b.vy -= 620
      b.spin += Math.random() * 8 - 4
      wake()
    } else {
      const svg = e.currentTarget.firstElementChild as SVGElement
      const n = (turns.current[id] = (turns.current[id] ?? 0) + 1)
      svg.style.rotate = n * 135 + 'deg'
      svg.style.translate = n % 2 ? '-22px 14px' : '0 0'
    }
    const r = e.currentTarget.getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2, 10, 80)
    award('poke', id)
  }
  const down = (id: string) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    hand.current = { id, x: e.clientX, y: e.clientY, far: false }
  }
  const move = (e: PointerEvent) => {
    const h = hand.current
    if (!h || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    if (!h.far) {
      if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return
      h.far = true
      pickUp(h.id, h.x, h.y)
    }
    const held = sim.current?.held
    if (held) Object.assign(held, { x: e.clientX, y: Math.min(e.clientY, innerHeight - 8) })
  }
  const up = () => {
    if (!hand.current) return
    all.current[hand.current.id]?.classList.remove('held')
    if (sim.current) sim.current.held = null
  }

  return (
    <>
      <div className={'memphis' + (loose ? ' loose' : '')} role="group" aria-label={t({ en: 'Loose shapes', ru: 'Незакреплённые фигуры', he: 'צורות רופפות', fr: 'Formes mobiles' })}>
        <i className="dots a" />
        <i className="dots b" />
        {SHAPES.map((s, i) => (
          <button
            key={s.id} ref={(el) => { all.current[s.id] = el }}
            className={'shape ' + s.id}
            aria-label={t({ en: `Loose shape ${i + 1}`, ru: `Фигура ${i + 1}`, he: `צורה ${i + 1}`, fr: `Forme ${i + 1}` })}
            style={{ '--x': s.x + '%', '--y': s.y + '%', '--w': s.w + 'px' } as CSSProperties}
            onClick={poke(s.id)} onPointerDown={down(s.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          >
            <svg viewBox={s.box} aria-hidden="true">{s.art}</svg>
          </button>
        ))}
      </div>
      {loose && <button className="btn tidy" onClick={tidy}>{t({ en: 'Tidy up', ru: 'Прибрать', he: 'לסדר', fr: 'Ranger' })}</button>}
    </>
  )
}
