import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { L } from './i18n'
import { burst } from './burst'
import { load, save } from './storage'
import type { CursorId } from '../ui/cursors'

export type Level = { at: number; name: L; cursor: CursorId }

/** Every level hands the visitor a new cursor. */
export const LEVELS: Level[] = [
  { at: 0, name: { en: 'Guest', ru: 'Гость' }, cursor: 'arrow' },
  { at: 40, name: { en: 'Nosy', ru: 'Любопытный нос' }, cursor: 'star' },
  { at: 90, name: { en: 'Explorer', ru: 'Исследователь' }, cursor: 'paw' },
  { at: 140, name: { en: 'Regular', ru: 'Свой человек' }, cursor: 'pawn' },
  { at: 170, name: { en: 'Legend', ru: 'Легенда' }, cursor: 'bolt' },
]

/** `steps` > 1 means the quest counts different things (e.g. eight shapes). */
export type Quest = { id: string; xp: number; steps: number; name: L }

export const QUESTS: Quest[] = [
  { id: 'poke', xp: 10, steps: 8, name: { en: 'Poke every loose shape', ru: 'Ткнуть все фигуры на фоне' } },
  { id: 'visit', xp: 10, steps: 3, name: { en: 'Open the finished tabs', ru: 'Открыть готовые вкладки' } },
  { id: 'face', xp: 20, steps: 1, name: { en: 'Shuffle the portrait', ru: 'Перемешать портрет' } },
  { id: 'lang', xp: 20, steps: 1, name: { en: 'Switch the site language', ru: 'Переключить язык сайта' } },
  { id: 'cursor', xp: 20, steps: 1, name: { en: 'Change your cursor', ru: 'Сменить курсор' } },
  { id: 'review', xp: 10, steps: 1, name: { en: 'Flip through the reviews', ru: 'Полистать отзывы' } },
]

export const levelIndex = (xp: number) => LEVELS.reduce((best, l, i) => (xp >= l.at ? i : best), 0)

export type Toast = { key: number; kind: 'xp' | 'level' | 'info'; text: L; undo?: () => void }

type Xp = {
  xp: number
  level: number
  count: (quest: string) => number
  has: (quest: string, step?: string) => boolean
  award: (quest: string, step?: string) => void
  reset: () => void
  toast: Toast | null
  say: (text: L, undo?: () => void) => void
  dismiss: () => void
}

const Ctx = createContext<Xp | null>(null)

export function XpProvider({ children }: { children: ReactNode }) {
  const [done, setDone] = useState<string[]>(() => load<string[]>('quests', []))
  const doneRef = useRef(done)
  const [toast, setToast] = useState<Toast | null>(null)
  const key = useRef(0)

  const show = useCallback((t: Omit<Toast, 'key'>) => setToast({ ...t, key: ++key.current }), [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), toast.undo ? 6000 : toast.kind === 'level' ? 4200 : 2000)
    return () => clearTimeout(id)
  }, [toast])

  const total = (list: string[]) =>
    QUESTS.reduce((sum, q) => sum + q.xp * Math.min(q.steps, list.filter((d) => d.startsWith(q.id + ':')).length), 0)

  const award = useCallback(
    (quest: string, step = '1') => {
      const id = `${quest}:${step}`
      if (doneRef.current.includes(id)) return
      const before = total(doneRef.current)
      const next = [...doneRef.current, id]
      const after = total(next)
      doneRef.current = next
      setDone(next)
      save('quests', next)
      if (after === before) return
      const lvl = levelIndex(after)
      if (lvl > levelIndex(before)) {
        show({
          kind: 'level',
          text: {
            en: `Level ${lvl + 1}: ${LEVELS[lvl].name.en}. New cursor unlocked`,
            ru: `Уровень ${lvl + 1}: ${LEVELS[lvl].name.ru}. Новый курсор открыт`,
          },
        })
        burst(innerWidth / 2, innerHeight - 90, 34, 260)
      } else show({ kind: 'xp', text: { en: `+${after - before} XP`, ru: `+${after - before} XP` } })
    },
    [show],
  )

  const reset = useCallback(() => {
    doneRef.current = []
    setDone([])
    save('quests', [])
  }, [])

  const say = useCallback((text: L, undo?: () => void) => show({ kind: 'info', text, undo }), [show])

  const value = useMemo<Xp>(() => {
    const xp = total(done)
    return {
      xp,
      level: levelIndex(xp),
      count: (q) => done.filter((d) => d.startsWith(q + ':')).length,
      has: (q, s = '1') => done.includes(`${q}:${s}`),
      award,
      reset,
      toast,
      say,
      dismiss: () => setToast(null),
    }
  }, [done, toast, award, reset, say])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useXp = () => useContext(Ctx)!
