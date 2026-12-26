import { TEXTS, type Contact, type Visibility } from '../content/site'
import { useContent } from '../core/content'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { useSession } from '../core/session'
import { toLink } from '../modules/overview/link'
import { Pencil, Text } from './bits'
import { useEditor, VISIBILITY } from './Editor'
import { useOwner } from './entries'

const ICONS: Record<string, string> = {
  telegram: 'M3 15L29 4l-5 23-8-6-5 5-1-8 14-11L8 17z',
  instagram: 'M9 4h14a5 5 0 015 5v14a5 5 0 01-5 5H9a5 5 0 01-5-5V9a5 5 0 015-5zM16 10.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM23 9h.1',
  linkedin: 'M4 4h24v24H4zM10 14v9M10 9.5v.1M15.5 23v-9M15.5 18c0-5 7-5 7 0v5',
  chess: 'M16 4a5 5 0 013 9l2 9H11l2-9a5 5 0 013-9zM10 22h12l3 6H7z',
  github: 'M9 6v14M23 12a3 3 0 100-6 3 3 0 000 6zM9 26a3 3 0 100-6 3 3 0 000 6zM9 6a.1.1 0 100-.1M23 12c0 6-6 7-12 9',
  email: 'M4 7h24v18H4zM4 8l12 10L28 8',
}
const LINK_ICON = 'M13 19l6-6M14 9l4-4a6 6 0 019 9l-4 4M18 23l-4 4a6 6 0 01-9-9l4-4'

/** At the bottom of the overview: where to find Andrei, and how much helping there has been. */
export function Footer() {
  const { t } = useI18n()
  const { role } = useSession()
  const { say } = useProgress()
  const { contacts, update } = useContent()
  const edit = useEditor()
  const owner = role === 'owner'

  const open = (c: Contact, isNew = false) =>
    edit({
      title: isNew ? { en: 'Add a link', ru: 'Добавить ссылку' } : { en: c.label, ru: c.label },
      values: { label: c.label, url: (c.url ?? '').replace(/^mailto:/, ''), visible: c.visible },
      fields: () => [
        { key: 'label', label: { en: 'Name', ru: 'Название' } },
        { key: 'url', label: { en: 'Link or email', ru: 'Ссылка или почта' }, hint: { en: 'Leave empty to hide it from visitors.', ru: 'Если оставить пустым, гости её не увидят.' } },
        VISIBILITY,
      ],
      check: (v) =>
        !v.label.trim() ? { en: 'Give it a name.', ru: 'Нужно название.' }
        : v.url.trim() && !toLink(v.url) ? { en: 'That doesn’t look like a link or an email.', ru: 'Это не похоже на ссылку или почту.' }
        : null,
      onSave: (v) => {
        const next: Contact = { ...c, label: v.label.trim(), url: v.url.trim() ? toLink(v.url) : null, visible: v.visible as Visibility }
        update(({ contacts: all }) => ({ contacts: isNew ? [...all, next] : all.map((x) => (x.id === c.id ? next : x)) }))
      },
      remove: isNew ? undefined : {
        label: { en: 'delete', ru: 'удалить' },
        run: () => {
          let before: Contact[] = []
          update(({ contacts: all }) => { before = all; return { contacts: all.filter((x) => x.id !== c.id) } })
          say({ en: `Deleted “${c.label}”`, ru: `Удалено: «${c.label}»` }, () => update(() => ({ contacts: before })))
        },
      },
    })

  return (
    <footer className="foot">{(contacts.length > 0 || owner) && <section aria-labelledby="contacts-h">
      <h2 id="contacts-h"><Text id="overview.contacts" /></h2>
      <ul className="contacts">
        {contacts.map((c) => {
          const icon = <svg viewBox="0 0 32 32" aria-hidden="true"><path d={ICONS[c.id] ?? LINK_ICON} /></svg>
          if (!owner)
            return (
              <li key={c.id}>
                <a className="btn contact" style={{ background: c.color }} href={c.url!} {...(c.url!.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>{icon}{c.label}</a>
              </li>
            )
          const note = !c.url ? t({ en: 'add link', ru: 'нужна ссылка' }) : c.visible === 'private' ? t({ en: 'only me', ru: 'только я' }) : t({ en: 'edit', ru: 'изменить' })
          return (
            <li key={c.id}>
              <button className={'contact ' + (c.url ? 'btn' : 'gap') + (c.visible === 'private' ? ' secret' : '')} style={c.url ? { background: c.color } : undefined} onClick={() => open(c)}>
                {icon}{c.label}<small>{note}</small>
              </button>
            </li>
          )
        })}
        {owner && (
          <li>
            <button className="contact gap" onClick={() => open({ id: crypto.randomUUID(), label: '', url: null, visible: 'public', color: ['var(--orange)', 'var(--blue)', 'var(--pink)', 'var(--mint)'][contacts.length % 4] }, true)}>
              {t({ en: '+ Add a link', ru: '+ Добавить ссылку' })}
            </button>
          </li>
        )}
      </ul>
    </section>}<Helped /></footer>
  )
}

const COUNTS = ['helped.people', 'helped.hours'] as const
/** Two numbers Andrei types in. A visitor sees only the ones that are filled in. */
function Helped() {
  const { t } = useI18n()
  const { text, update } = useContent()
  const owner = useOwner()
  const edit = useEditor()
  const shown = COUNTS.filter((id) => owner || text(`${id}.number`))
  if (!shown.length) return null
  const open = () =>
    edit({
      title: { en: 'People and hours', ru: 'Люди и часы' },
      values: { people: text('helped.people.number'), hours: text('helped.hours.number') },
      fields: () => [
        { key: 'people', label: TEXTS['helped.people'], hint: { en: 'A number, or something like 100+. Empty = visitors don’t see it.', ru: 'Число или, например, 100+. Если пусто, гости этого не видят.' } },
        { key: 'hours', label: TEXTS['helped.hours'] },
      ],
      onSave: (v) => {
        const same = (s: string) => ({ en: s.trim(), ru: s.trim() })
        update((c) => ({ texts: { ...c.texts, 'helped.people.number': same(v.people), 'helped.hours.number': same(v.hours) } }))
      },
    })
  return (
    <dl className="helped">
      {shown.map((id) => {
        const n = text(`${id}.number`)
        return <div key={id} className={n ? '' : 'empty'}><dt>{text(id)}</dt><dd>{n || <button className="link" onClick={open}>{t({ en: 'add a number', ru: 'впиши число' })}</button>}</dd></div>
      })}
      {owner && <Pencil label={t({ en: 'the numbers', ru: 'числа' })} onClick={open} />}
    </dl>
  )
}
