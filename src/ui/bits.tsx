import { TEXTS, type TextId } from '../content/site'
import { useContent } from '../core/content'
import { useI18n, type L } from '../core/i18n'
import { useSession } from '../core/session'
import { both, readBoth, split, useEditor } from './Editor'

export function Pencil({ label, onClick }: { label: string; onClick: () => void }) {
  const { t } = useI18n()
  return (
    <button className="pencil" aria-label={`${t({ en: 'Edit', ru: 'Изменить' })}: ${label}`} onClick={onClick}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17l1-4L14 3l3 3L7 16z" /></svg>
    </button>
  )
}

/** Site text that grows a pencil in "me" mode. */
export function Text({ id, area }: { id: TextId; area?: boolean }) {
  const { text } = useContent()
  return <>{text(id).replace(/\[(.+?)\]/g, '$1')}<EditText id={id} area={area} /></>
}

/** `lines`: a list with one item per line, and how many there have to be. */
export function EditText({ id, area, rows, lines, name, hint }: { id: TextId; area?: boolean; rows?: number; lines?: number; name?: L; hint?: L }) {
  const { t } = useI18n()
  const { role } = useSession()
  const { raw, text, update } = useContent()
  const edit = useEditor()
  if (role !== 'owner') return null
  const now = raw(id)
  const forget = () => update((c) => { const { [id]: _, ...texts } = c.texts; return { texts } })
  return (
    <Pencil
      label={name ? t(name) : text(id).replace(/[[\]]/g, '') || t({ en: 'text', ru: 'текст' })}
      onClick={() =>
        edit({
          title: { en: 'Edit text', ru: 'Изменить текст' },
          values: split(now, 'text'),
          fields: () =>
            both('text', { en: 'Text', ru: 'Текст' }, area ? 'area' : 'text',
              hint ?? (TEXTS[id].en.includes('[') ? { en: '[Brackets] put words in the coloured box.', ru: '[Скобки] помещают слова в цветную рамку.' } : undefined)).map((f) => ({ ...f, rows })),
          check: (v) => {
            const wrong = lines && Object.values(v).map((x) => x.split('\n').filter((l) => l.trim()).length).find((n) => n && n !== lines)
            return wrong ? { en: `There have to be ${lines} lines, and one language has ${wrong}.`, ru: `Должно быть строк: ${lines}, а в одном из языков их ${wrong}.` } : null
          },
          onSave: (v) => {
            const l = readBoth(v, 'text')
            if (l.en) update((c) => ({ texts: { ...c.texts, [id]: l } }))
            else forget()
          },
          remove: { label: { en: 'back to the original', ru: 'вернуть как было' }, run: forget },
        })
      }
    />
  )
}

/** Plain words, then [a boxed part]. */
export function Boxed({ text, fill }: { text: string; fill: string }) {
  return <>{text.split(/\[(.+?)\]/).map((part, i) => (i % 2 ? <span key={i} className="boxed" style={{ background: fill }}>{part}</span> : part))}</>
}

export function Title({ id, fill }: { id: TextId; fill: string }) {
  const { text } = useContent()
  return <h1 className="title"><Boxed text={text(id)} fill={fill} /><EditText id={id} /></h1>
}
