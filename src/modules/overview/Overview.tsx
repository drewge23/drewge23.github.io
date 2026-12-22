import { useState } from 'react'
import type { Contact, Review, Visibility } from '../../content/site'
import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useSession } from '../../core/session'
import { useXp } from '../../core/xp'
import { Pencil, Text, Title } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { Face } from './Face'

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
      <Reviews />
    </>
  )
}

function Portrait() {
  const { t } = useI18n()
  const { role } = useSession()
  const { award } = useXp()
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
        {portrait ? text('name') : (
          <button onClick={() => { setSeed(seed + 1); award('face') }}>{t({ en: 'Shuffle my face', ru: 'Перемешать лицо' })}</button>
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

/** Accepts "t.me/me", "https://…" or an email address. null = not a usable link. */
export function toLink(input: string): string | null {
  const s = input.trim()
  if (/^(mailto:)?[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/i.test(s)) return 'mailto:' + s.replace(/^mailto:/i, '')
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : 'https://' + s)
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

function Contacts() {
  const { t } = useI18n()
  const { role } = useSession()
  const { say } = useXp()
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

const TINT = ['var(--white)', 'var(--yellow)', 'var(--mint)', 'var(--purple)']

function Reviews() {
  const { t } = useI18n()
  const { role } = useSession()
  const { award, say } = useXp()
  const { reviews, update } = useContent()
  const edit = useEditor()
  const [top, setTop] = useState(0)
  const owner = role === 'owner'
  if (!reviews.length && !owner) return null
  const at = Math.min(top, Math.max(0, reviews.length - 1))
  const r: Review | undefined = reviews[at]

  const flip = (step: number) => {
    setTop((at + step + reviews.length) % reviews.length)
    award('review')
  }
  const open = (x?: Review) =>
    edit({
      title: x ? { en: 'Edit review', ru: 'Изменить отзыв' } : { en: 'Add a review', ru: 'Добавить отзыв' },
      values: {
        'text.en': x?.text.en ?? '', 'text.ru': x?.text.ru ?? '', author: x?.author ?? '',
        'about.en': x?.about.en ?? '', 'about.ru': x?.about.ru ?? '', visible: x?.visible ?? 'private',
      },
      fields: () => [
        ...both('text', { en: 'Review', ru: 'Отзыв' }, 'area'),
        { key: 'author', label: { en: 'Student’s name', ru: 'Имя ученика' }, hint: { en: 'As the student agreed to be shown.', ru: 'Так, как ученик разрешил подписать.' } },
        ...both('about', { en: 'What you taught', ru: 'Чему учился' }),
        VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'text').en ? null : { en: 'The review is empty.', ru: 'Отзыв пустой.' }),
      onSave: (v) => {
        const next: Review = { id: x?.id ?? crypto.randomUUID(), text: readBoth(v, 'text'), author: v.author.trim(), about: readBoth(v, 'about'), visible: v.visible as Visibility }
        update(({ reviews: all }) => ({ reviews: x ? all.map((y) => (y.id === x.id ? next : y)) : [...all, next] }))
        if (!x) setTop(reviews.length)
      },
      remove: x && {
        label: { en: 'delete', ru: 'удалить' },
        run: () => {
          let before: Review[] = []
          update(({ reviews: all }) => { before = all; return { reviews: all.filter((y) => y.id !== x.id) } })
          say({ en: 'Review deleted', ru: 'Отзыв удалён' }, () => update(() => ({ reviews: before })))
        },
      },
    })

  return (
    <section className="reviews" aria-labelledby="reviews-h">
      <h2 id="reviews-h"><Text id="overview.reviews" /></h2>
      {r ? (
        <div className="deck">
          <blockquote key={r.id} className={r.visible === 'private' ? 'secret' : ''} style={{ background: TINT[at % TINT.length] }} aria-live="polite">
            <p>{t(r.text)}</p>
            <footer>{[r.author, t(r.about), r.visible === 'private' && t({ en: 'only me', ru: 'только я' })].filter(Boolean).join(' · ')}</footer>
          </blockquote>
        </div>
      ) : (
        <p className="note">{t({ en: 'No reviews yet. Visitors don’t see this section until there is one.', ru: 'Отзывов пока нет. Пока их нет, гости этот раздел не видят.' })}</p>
      )}
      <div className="deck-nav">
        {reviews.length > 1 && (
          <>
            <button className="btn" onClick={() => flip(-1)} aria-label={t({ en: 'Previous review', ru: 'Предыдущий отзыв' })}>←</button>
            <span className="mono">{at + 1} / {reviews.length}</span>
            <button className="btn" onClick={() => flip(1)} aria-label={t({ en: 'Next review', ru: 'Следующий отзыв' })}>→</button>
          </>
        )}
        {owner && r && <button className="btn" onClick={() => open(r)}>{t({ en: 'Edit', ru: 'Изменить' })}</button>}
        {owner && <button className="btn save" onClick={() => open()}>{t({ en: 'Add a review +', ru: 'Добавить отзыв +' })}</button>}
      </div>
    </section>
  )
}
