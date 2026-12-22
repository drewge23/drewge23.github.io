import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { burst } from '../core/burst'
import type { L } from '../core/i18n'
import { load, save } from '../core/storage'

export type CursorId = 'arrow' | 'star' | 'paw' | 'pawn' | 'bolt'

const S = `stroke="#111" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`

/** SVG body in a 36×36 box + the pixel that actually clicks. */
export const CURSORS: Record<CursorId, { name: L; hot: [number, number]; body: (fill: string) => string }> = {
  arrow: {
    name: { en: 'Pointer', ru: 'Стрелка' },
    hot: [4, 3],
    body: (f) => `<path d="M7 7l23 12-11 3-5 10z" fill="#111" ${S}/><path d="M4 3l23 12-11 3-5 11z" fill="${f}" ${S}/>`,
  },
  star: {
    name: { en: 'Star', ru: 'Звезда' },
    hot: [17, 17],
    body: (f) =>
      `<path d="M17 3l4.2 9 9.8 1.2-7.2 6.8 1.9 9.8L17 25l-8.7 4.8 1.9-9.800L3 13.2 12.8 12z" fill="${f}" ${S}/>`,
  },
  paw: {
    name: { en: 'Paw', ru: 'Лапа' },
    hot: [18, 6],
    body: (f) =>
      `<g fill="${f}" ${S}><ellipse cx="6.5" cy="16" rx="3.5" ry="4.5"/><ellipse cx="13.5" cy="8" rx="3.7" ry="5"/><ellipse cx="22.5" cy="8" rx="3.7" ry="5"/><ellipse cx="29.5" cy="16" rx="3.5" ry="4.5"/><path d="M18 16c5 0 9.5 6 9.5 10.5 0 3.5-3 5-5.5 4.5-1.5-.3-2.5-.6-4-.6s-2.5.3-4 .6c-2.5.5-5.5-1-5.5-4.500C8.5 22 13 16 18 16z"/></g>`,
  },
  pawn: {
    name: { en: 'Pawn', ru: 'Пешка' },
    hot: [18, 4],
    body: (f) =>
      `<g fill="${f}" ${S}><path d="M14.5 15h7l2 11h-11z"/><circle cx="18" cy="9" r="6"/><path d="M8 32c0-4 3-6 6-6h8c3 0 6 2 6 6z"/></g>`,
  },
  bolt: {
    name: { en: 'Bolt', ru: 'Молния' },
    hot: [22, 3],
    body: (f) => `<path d="M22 3L6 20h10l-4 13 18-19H19z" fill="${f}" ${S}/>`,
  },
}

export const cursorSvg = (id: CursorId, fill: string, size = 36) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 36">${CURSORS[id].body(fill)}</svg>`

const css = (id: CursorId, fill: string, fallback: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(cursorSvg(id, fill))}") ${CURSORS[id].hot.join(' ')}, ${fallback}`

type Choice = CursorId | 'system'
const Ctx = createContext<{ cursor: Choice; setCursor: (c: Choice) => void } | null>(null)

/**
 * Uses the browser's own cursor slot instead of an element chasing the mouse:
 * no lag, touch devices ignore it, and it falls back to the normal cursor.
 */
export function CursorProvider({ children }: { children: ReactNode }) {
  const [cursor, set] = useState<Choice>(() => load<Choice>('cursor', 'arrow'))
  useEffect(() => {
    const root = document.documentElement.style
    if (cursor === 'system' || !CURSORS[cursor]) {
      root.removeProperty('--cur')
      root.removeProperty('--cur-hot')
    } else {
      root.setProperty('--cur', css(cursor, '#FF5FA2', 'auto'))
      root.setProperty('--cur-hot', css(cursor, '#FFD23F', 'pointer'))
    }
  }, [cursor])
  useEffect(() => {
    const down = (e: PointerEvent) => e.pointerType === 'mouse' && burst(e.clientX, e.clientY)
    addEventListener('pointerdown', down)
    return () => removeEventListener('pointerdown', down)
  }, [])
  const setCursor = (c: Choice) => {
    set(c)
    save('cursor', c)
  }
  return <Ctx.Provider value={{ cursor, setCursor }}>{children}</Ctx.Provider>
}

export const useCursor = () => useContext(Ctx)!
