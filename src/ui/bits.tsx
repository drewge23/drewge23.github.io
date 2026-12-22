import type { TextId } from '../content/site'
import { useContent } from '../core/content'
import { useI18n, type L } from '../core/i18n'
import { useSession } from '../core/session'
import { levelsFor, type Skill } from '../modules/skills/data'
import { both, readBoth, useEditor } from './Editor'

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
  return <>{text(id)}<EditText id={id} area={area} /></>
}

export function EditText({ id, area }: { id: TextId; area?: boolean }) {
  const { role } = useSession()
  const { raw, text, update } = useContent()
  const edit = useEditor()
  if (role !== 'owner') return null
  const now = raw(id)
  const forget = () => update((c) => { const { [id]: _, ...texts } = c.texts; return { texts } })
  return (
    <Pencil
      label={text(id).replace(/[[\]]/g, '')}
      onClick={() =>
        edit({
          title: { en: 'Edit text', ru: 'Изменить текст' },
          values: { 'text.en': now.en, 'text.ru': now.ru },
          fields: () =>
            both('text', { en: 'Text', ru: 'Текст' }, area ? 'area' : 'text',
              id.includes('.title') ? { en: '[Brackets] put words in the coloured box.', ru: '[Скобки] помещают слова в цветную рамку.' } : undefined),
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

export function Meter({ skill, color, onSet }: { skill: Skill; color: string; onSet?: (level: number) => void }) {
  const { t } = useI18n()
  const levels: L[] = levelsFor(skill.kind)
  const label = (i: number) => `${t(skill.name)}: ${t(levels[i])}`
  if (!onSet)
    return (
      <div className="meter" role="img" aria-label={label(skill.level - 1)}>
        {levels.map((_, i) => <i key={i} style={i < skill.level ? { background: color } : undefined} />)}
      </div>
    )
  return (
    <div className="meter edit">
      {levels.map((l, i) => (
        <button
          key={i}
          title={t(l)}
          aria-label={label(i)}
          aria-pressed={i + 1 === skill.level}
          style={i < skill.level ? { background: color } : undefined}
          onClick={() => onSet(i + 1)}
        />
      ))}
    </div>
  )
}
