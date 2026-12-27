import type { ReactNode } from 'react'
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
