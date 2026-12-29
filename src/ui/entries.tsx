import { useEffect, useRef, type ReactNode } from 'react'
import type { Entry } from '../content/site'
import { useI18n, type L } from '../core/i18n'
import { useSession } from '../core/session'
import { toLink } from '../modules/overview/link'
import { Pencil } from './bits'
import { both, type Field, type Values } from './Editor'

export const useOwner = () => useSession().role === 'owner'

/** Visibility switch, draft mark and pencil under an item, in "me" mode only. */
export function Controls<T extends Entry>({ item, name, put, edit }: { item: T; name: string; put: (x: T) => void; edit: () => void }) {
  const { t } = useI18n()
  if (!useOwner()) return null
  const on = item.visible === 'public' && !item.draft
  return (
    <div className="owner-row">
      <button
        className={'chip ' + (on ? 'on' : '')}
        role="switch"
        aria-checked={on}
        aria-label={`${name}: ${t({ en: 'visible to everyone', ru: 'видно всем' })}`}
        onClick={() => put({ ...item, visible: on ? 'private' : 'public', draft: undefined })}
      >
        {on ? t({ en: 'Everyone', ru: 'Все' }) : t({ en: 'Only me', ru: 'Только я' })}
      </button>
      {item.draft && <small>{t({ en: 'draft: check it', ru: 'черновик: проверь' })}</small>}
      <Pencil label={name} onClick={edit} />
    </div>
  )
}

/** Two arrows that move an item of a list, in "me" mode only. Goes into a `li` with the class `movable`. */
export function Mover({ name, at, of, move }: { name: string; at: number; of: number; move: (step: number) => void }) {
  const { t } = useI18n()
  const box = useRef<HTMLSpanElement>(null)
  const pressed = useRef<number | null>(null)
  // moving the row takes the focus away: give it back, to the other arrow at the end of the list
  useEffect(() => {
    if (pressed.current === null) return
    const [up, down] = box.current!.querySelectorAll('button')
    const same = pressed.current < 0 ? up : down
    ;(same.disabled ? (same === up ? down : up) : same).focus()
    pressed.current = null
  }, [at])
  if (!useOwner() || of < 2) return null
  const go = (step: number) => { pressed.current = step; move(step) }
  return (
    <span className="mover" ref={box}>
      <button disabled={at === 0} onClick={() => go(-1)} aria-label={`${t({ en: 'Move up', ru: 'Выше' })}: ${name}`}>↑</button>
      <button disabled={at === of - 1} onClick={() => go(1)} aria-label={`${t({ en: 'Move down', ru: 'Ниже' })}: ${name}`}>↓</button>
    </span>
  )
}

export function Toolbar({ children }: { children: ReactNode }) {
  return useOwner() ? <div className="toolbar">{children}</div> : null
}

export function Empty({ show }: { show: boolean }) {
  const { t } = useI18n()
  return show ? <p className="note">{t({ en: 'Nothing here yet. Visitors don’t see this until there is something for them.', ru: 'Пока пусто. Гости не увидят этого, пока для них ничего нет.' })}</p> : null
}

export const LINK: Field = { key: 'url', label: { en: 'Link', ru: 'Ссылка' }, hint: { en: 'Optional.', ru: 'Необязательно.' } }
export const badLink = (v: Values, key = 'url'): L | null =>
  v[key].trim() && !toLink(v[key]) ? { en: 'That doesn’t look like a link.', ru: 'Это не похоже на ссылку.' } : null
export const readLink = (v: Values, key = 'url') => (v[key].trim() ? toLink(v[key]) : null)
export { split } from './Editor'
/** When a book first came out. */
export const YEAR = both('year', { en: 'Year it came out', ru: 'Год выхода' }, 'text', { en: 'Optional. For a plain number one language is enough.', ru: 'Необязательно. Если это просто число, хватит одного языка.' })
export const newId = () => crypto.randomUUID()
export const NEEDS_NAME: L = { en: 'Give it a name.', ru: 'Нужно название.' }
export const DELETE: L = { en: 'delete', ru: 'удалить' }
export const outside = { target: '_blank', rel: 'noreferrer' }
