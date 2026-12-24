import { useState } from 'react'
import type { Contact, Visibility } from '../../content/site'
import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useSession } from '../../core/session'
import { useProgress } from '../../core/progress'
import { Pencil, Text, Title } from '../../ui/bits'
import { useEditor, VISIBILITY } from '../../ui/Editor'
import { Calendar } from '../calendar/Calendar'
import { Skills } from '../skills/Skills'
import { Face } from './Face'
import { toLink } from './link'
import { Reviews } from './Reviews'

const ICONS: Record<string, string> = {
  telegram: 'M3 15L29 4l-5 23-8-6-5 5-1-8 14-11L8 17z',
  instagram: 'M9 4h14a5 5 0 015 5v14a5 5 0 01-5 5H9a5 5 0 01-5-5V9a5 5 0 015-5zM16 10.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM23 9h.1',
  linkedin: 'M4 4h24v24H4zM10 14v9M10 9.5v.1M15.5 23v-9M15.5 18c0-5 7-5 7 0v5',
  chess: 'M16 4a5 5 0 013 9l2 9H11l2-9a5 5 0 013-9zM10 22h12l3 6H7z',
  github: 'M9 6v14M23 12a3 3 0 100-6 3 3 0 000 6zM9 26a3 3 0 100-6 3 3 0 000 6zM9 6a.1.1 0 100-.1M23 12c0 6-6 7-12 9',
  email: 'M4 7h24v18H4zM4 8l12 10L28 8',
}
const LINK_ICON = 'M13 19l6-6M14 9l4-4a6 6 0 019 9l-4 4M18 23l-4 4a6 6 0 01-9-9l4-4'

export function Overview() {
  return (
    <>
      <div className="hero">
        <div className="hello">
          <Title id="overview.title" fill="var(--pink)" />
          <p className="lead"><Text id="overview.lead" area /></p>
          <Contacts />
        </div>
        <Portrait />
      </div>
      <Skills />
      <Reviews />
      <Calendar />
    </>
  )
}

function Portrait() {
  const { t } = useI18n()
  const { role } = useSession()
  const { portrait, text, update } = useContent()
  const edit = useEditor()
  const [seed, setSeed] = useState(5)
  const label = t({ en: 'Portrait', ru: 'Портрет' })
  return (
    <figure className="portrait">
      <div className="arch">
        {portrait ? <img src={portrait} alt={`${label}: ${text('name')}`} /> : <Face seed={seed} />}
      </div>
      <figcaption className="plinth">
        {portrait ? <span><Text id="portrait.text" /></span> : (
          <button onClick={() => setSeed(seed + 1)}>{t({ en: 'Shuffle my face', ru: 'Перемешать лицо' })}</button>
        )}
      </figcaption>
      {role === 'owner' && (
        <Pencil
          label={label}
          onClick={() =>
            edit({
              title: { en: 'Portrait', ru: 'Портрет' },
              values: { photo: portrait ?? '' },
              fields: () => [{ key: 'photo', type: 'image', label: { en: 'Photo', ru: 'Фото' } }],
              onSave: (v) => update(() => ({ portrait: v.photo || null })),
              remove: portrait ? { label: { en: 'use the drawn portrait', ru: 'вернуть рисованный портрет' }, run: () => update(() => ({ portrait: null })) } : undefined,
            })
          }
        />
      )}
    </figure>
  )
}

function Contacts() {
  const { t } = useI18n()
  const { role } = useSession()
  const { say } = useProgress()
  const { contacts, update } = useContent()
  const edit = useEditor()
  const owner = role === 'owner'
  if (!contacts.length && !owner) return null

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
    <section aria-labelledby="contacts-h">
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
    </section>
  )
}
