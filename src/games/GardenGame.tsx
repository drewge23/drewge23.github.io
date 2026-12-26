import { useState } from 'react'
import { useContent } from '../core/content'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { save } from '../core/storage'
import { Breath } from '../modules/exercises/players'
import { dice, garden, grow, place, type Plant } from './garden.ts'

const BRIGHT = ['var(--pink)', 'var(--yellow)', 'var(--blue)', 'var(--purple)', 'var(--orange)']
const line = { stroke: '#111', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** Cut-paper plants, rooted at (0, 0) and growing up. */
function Art({ seed }: { seed: number }) {
  const r = dice(seed), pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)]
  const kind = Math.floor(r() * 6), a = pick(BRIGHT), b = pick(BRIGHT.filter((c) => c !== a)), h = 44 + r() * 26, bend = r() * 14 - 7
  const stem = <><path d={`M0 0Q${bend} ${-h / 2} 0 ${-h}`} fill="none" {...line} strokeWidth="3" /><path d={`M0 ${-h * 0.3}q14 -2 16 -14q-14 0 -16 14z`} fill="var(--mint)" {...line} /></>
  if (kind === 0) return <>{stem}{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 3) * 9} cy={-h + Math.sin((i * Math.PI) / 3) * 9} r="7" fill={a} {...line} />)}<circle cy={-h} r="6" fill={b} {...line} /></>
  if (kind === 1) return <>{stem}<path d={`M-11 ${-h - 14}l6 6 5 -9 5 9 6 -6v12a11 11 0 01-22 0z`} fill={a} {...line} /></>
  if (kind === 2) return <><path d={`M-9 0v${-h * 0.8}a9 9 0 0118 0V0z`} fill="var(--mint)" {...line} /><path d={`M9 ${-h * 0.3}h8v-14M-9 ${-h * 0.45}h-8v-12`} fill="none" {...line} strokeWidth="7" /><path d={`M9 ${-h * 0.3}h8v-14M-9 ${-h * 0.45}h-8v-12`} fill="none" stroke="var(--mint)" strokeWidth="3.4" strokeLinecap="round" /><circle cy={-h * 0.8 - 12} r="5" fill={a} {...line} /></>
  if (kind === 3) return <><path d="M-3 0h6v-26h-6z" fill="var(--orange)" {...line} />{[0, 1, 2].map((i) => <path key={i} d={`M${-22 + i * 5} ${-20 - i * 15}L0 ${-46 - i * 15}L${22 - i * 5} ${-20 - i * 15}z`} fill="var(--mint)" {...line} />)}</>
  if (kind === 4) return <><path d={`M-5 0h10l-2 ${-h * 0.45}h-6z`} fill="var(--white)" {...line} /><path d={`M-20 ${-h * 0.45}a20 20 0 0140 0z`} fill={a} {...line} /><circle cx="-7" cy={-h * 0.45 - 8} r="3" fill="#fff" /><circle cx="6" cy={-h * 0.45 - 11} r="2.6" fill="#fff" /></>
  return <>{[-34, 34, -14, 14, 0].map((deg, i) => <path key={i} d={`M0 0q-9 ${-h * 0.45} 0 ${-h * 0.85}q9 ${h * 0.4} 0 ${h * 0.85}z`} transform={`rotate(${deg})`} fill={i % 2 ? 'var(--mint)' : a} {...line} />)}</>
}

export default function Garden() {
  const { t, lang } = useI18n()
  const { award, say } = useProgress()
  const { exercises } = useContent()
  const [plants, setPlants] = useState<Plant[]>(garden)
  /** How far the breathing is, 0–1; the sprout follows it. */
  const [share, setShare] = useState<number | null>(null)
  const item = exercises.find((e) => e.kind === 'breath')

  const done = () => {
    const next = grow()
    setPlants(next)
    award('garden', String(next.length))
    if (item) award('exercise', item.id)
  }
  const clear = () => {
    const before = plants
    save('garden', [])
    setPlants([])
    say({ en: 'The garden is empty', ru: 'Сад пуст' }, () => { save('garden', before); setPlants(before) })
  }

  const W = 460, H = 330
  const spots = [...plants.map((p, i) => ({ ...p, i, ...place(i) })), ...(share === null ? [] : [{ seed: -1, day: '', i: plants.length, ...place(plants.length) }])].sort((a, b) => a.row - b.row)
  return (
    <div className="garden">
      <div className="bed">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t({ en: `Plants in the garden: ${plants.length}`, ru: `Растений в саду: ${plants.length}` })}>
          <circle cx={W - 62} cy="58" r="26" fill="var(--yellow)" {...line} />
          {[0, 1, 2].map((row) => (
            <g key={row}>
              <path d={`M-4 ${188 + row * 44}q${W / 4} ${row % 2 ? 12 : -12} ${W / 2 + 4} 0t${W / 2 + 4} 0V${H + 4}H-4z`} fill={['#bdeedb', '#85e3bd', 'var(--mint)'][row]} {...line} />
              {spots.filter((s) => s.row === row).map((s) => (
                <g key={s.i} transform={`translate(${s.x * W} ${204 + row * 44}) scale(${0.8 + row * 0.16})`}>
                  {s.seed < 0
                    ? <g style={{ scale: String(0.25 + (share ?? 0) * 0.75), transition: 'scale 1s linear' }}><path d="M0 0v-34" {...line} strokeWidth="3" /><path d="M0 -20q-16 -2 -18 -16q16 0 18 16zM0 -30q16 -2 18 -16q-16 0 -18 16z" fill="var(--mint)" {...line} /></g>
                    : <g className="plant"><title>{new Date(s.day).toLocaleDateString(lang, { day: 'numeric', month: 'long' })}</title><Art seed={s.seed} /></g>}
                </g>
              ))}
            </g>
          ))}
        </svg>
        {!plants.length && share === null && <p>{t({ en: 'Nothing grows here yet.', ru: 'Здесь пока ничего не растёт.' })}</p>}
      </div>
      <div className="garden-side">
        <Breath done={done} during={setShare} />
        {plants.length > 0 && <button className="link" onClick={clear}>{t({ en: 'start a new garden', ru: 'начать сад заново' })}</button>}
      </div>
    </div>
  )
}
