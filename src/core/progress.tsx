import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { TextId } from '../content/site'
import { ACHIEVEMENTS } from '../modules/achievements/data'
import { burst } from './burst'
import type { L } from './i18n'
import { load, save } from './storage'

/** `medal` = an achievement was just earned; its name is an editable site text. `first` = the first one ever. */
export type Toast = { key: number; text?: L; medal?: TextId; first?: boolean; undo?: () => void }

type Progress = {
  /** How many different things of one kind this visitor has done. */
  count: (kind: string) => number
  /** Achievements earned so far. */
  won: number
  award: (kind: string, step?: string, undo?: boolean) => void
  reset: () => void
  toast: Toast | null
  say: (text: L, undo?: () => void) => void
  dismiss: () => void
}
const Ctx = createContext<Progress | null>(null)
const countIn = (done: string[], kind: string) => done.filter((d) => d.startsWith(kind + ':')).length
const wonIn = (done: string[]) => ACHIEVEMENTS.filter((a) => countIn(done, a.counts) >= a.steps).length

/** What the visitor has done, kept in their own browser, plus the small messages at the bottom. */
export function ProgressProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState<string[]>(() => load<string[]>('quests', []))
  const latest = useRef(done)
  const [toast, setToast] = useState<Toast | null>(null)
  const key = useRef(0)

  const show = useCallback((t: Omit<Toast, 'key'>) => setToast({ ...t, key: ++key.current }), [])
  const say = useCallback((text: L, undo?: () => void) => show({ text, undo }), [show])
  const dismiss = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(dismiss, toast.undo || toast.first ? 6000 : toast.medal ? 4200 : 2000)
    return () => clearTimeout(id)
  }, [toast, dismiss])

  const set = useCallback((next: string[]) => {
    latest.current = next
    setDone(next)
    save('quests', next)
  }, [])

  const award = useCallback((kind: string, step = '1', undo = false) => {
    const id = `${kind}:${step}`
    if (latest.current.includes(id)) return
    set([...latest.current, id])
    const now = countIn(latest.current, kind)
    const won = ACHIEVEMENTS.find((a) => a.counts === kind && a.steps === now)
    if (!won) return
    show({ medal: won.name, first: wonIn(latest.current) === 1, undo: undo ? () => set(latest.current.filter((d) => d !== id)) : undefined })
    burst(innerWidth / 2, innerHeight - 90, 34, 260)
  }, [set, show])

  const reset = useCallback(() => {
    const before = latest.current
    set([])
    say({ en: 'Achievements cleared', ru: 'Достижения сброшены' }, () => set(before))
  }, [say, set])

  const value = useMemo<Progress>(
    () => ({ count: (kind) => countIn(done, kind), won: wonIn(done), award, reset, toast, say, dismiss }),
    [done, toast, award, reset, say, dismiss],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useProgress = () => useContext(Ctx)!
