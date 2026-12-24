import { useRef, type CSSProperties, type MouseEvent } from 'react'
import { burst } from '../core/burst'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'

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

export function Memphis() {
  const { t } = useI18n()
  const { award } = useProgress()
  const turns = useRef<Record<string, number>>({})

  const poke = (id: string) => (e: MouseEvent<HTMLButtonElement>) => {
    const svg = e.currentTarget.firstElementChild as SVGElement
    const n = (turns.current[id] = (turns.current[id] ?? 0) + 1)
    svg.style.rotate = n * 135 + 'deg'
    svg.style.translate = n % 2 ? '-22px 14px' : '0 0'
    const r = e.currentTarget.getBoundingClientRect()
    burst(r.left + r.width / 2, r.top + r.height / 2, 10, 80)
    award('poke', id)
  }

  return (
    <div className="memphis" role="group" aria-label={t({ en: 'Loose shapes', ru: 'Незакреплённые фигуры' })}>
      <i className="dots a" />
      <i className="dots b" />
      {SHAPES.map((s, i) => (
        <button
          key={s.id}
          className={'shape ' + s.id}
          aria-label={t({ en: `Loose shape ${i + 1}`, ru: `Фигура ${i + 1}` })}
          style={{ '--x': s.x + '%', '--y': s.y + '%', '--w': s.w + 'px' } as CSSProperties}
          onClick={poke(s.id)}
        >
          <svg viewBox={s.box} aria-hidden="true">{s.art}</svg>
        </button>
      ))}
    </div>
  )
}
