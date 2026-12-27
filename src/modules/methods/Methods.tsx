import { useState } from 'react'
import type { Method, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { Text } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { Controls, DELETE, Empty, NEEDS_NAME, newId, split, Toolbar, useOwner, YEAR } from '../../ui/entries'
import { TagFilter } from '../../ui/TagFilter'
import { inUse } from '../books/tags'
import { nameOf, readTag, TAGS } from './tags'

/** Methods that helped Andrei: one line each, pressing it opens the description. */
export function Methods() {
  const { t } = useI18n()
  const owner = useOwner()
  const { items, put, remove } = useList('methods')
  const edit = useEditor()
  const [openId, setOpenId] = useState<string | null>(null)
  /** null = all of them. */
  const [wanted, setWanted] = useState<string | null>(FIRST)

  const tags = inUse(items.map((m) => ({ tags: [m.tag] })))
  // nothing has this tag (any more): show the one with the most methods
  const tag = wanted === null || tags.some((x) => x.tag === wanted) ? wanted : tags[0]?.tag ?? null
  const shown = tag ? items.filter((m) => m.tag === tag) : items

  const open = (m?: Method) => {
    const used = tags.map((x) => x.tag)
    const names = [...new Set([...Object.keys(TAGS), ...used])].map(nameOf)
    edit({
      title: m?.name ?? { en: 'Add a method', ru: 'Добавить методику' },
      values: { ...split(m?.name, 'name'), tag: m ? t(nameOf(m.tag)) : '', ...split(m?.text, 'text'), ...split(m?.book, 'book'), ...split(m?.author, 'author'), ...split(m?.year, 'year'), visible: m?.visible ?? 'private' },
      fields: () => [
        ...both('name', { en: 'Name', ru: 'Название' }),
        { key: 'tag', label: { en: 'Tag', ru: 'Тег' }, hint: {
          en: `One. There are: ${names.map((x) => x.en).join(', ')}. You can type your own.`,
          ru: `Один. Уже есть: ${names.map((x) => x.ru).join(', ')}. Можно написать свой.`,
        } },
        ...both('text', { en: 'Description', ru: 'Описание' }, 'area'),
        ...both('book', { en: 'Book it’s from', ru: 'Из какой книги' }, 'text', OPTIONAL),
        ...both('author', { en: 'Author', ru: 'Автор' }, 'text', OPTIONAL),
        ...YEAR, VISIBILITY,
      ],
      check: (v) => (!readBoth(v, 'name').en ? NEEDS_NAME
        : !v.tag.trim() ? { en: 'Give it a tag.', ru: 'Нужен тег.' }
        : !readBoth(v, 'text').en ? { en: 'Write a description.', ru: 'Нужно описание.' } : null),
      onSave: (v) => {
        const now = readTag(v.tag, used)
        // stays in sight when it has another tag than the one on screen
        if (tag && tag !== now) setWanted(now)
        put({ id: m?.id ?? newId(), name: readBoth(v, 'name'), tag: now, text: readBoth(v, 'text'), book: readBoth(v, 'book'), author: readBoth(v, 'author'), year: readBoth(v, 'year'), visible: v.visible as Visibility })
      },
      remove: m && { label: DELETE, run: () => remove(m, m.name) },
    })
  }

  if (!items.length && !owner) return null
  return (
    <section className="part" aria-labelledby="methods-h">
      <div>
        <h2 id="methods-h"><Text id="methods.title" /></h2>
        <p><Text id="methods.lead" area /></p>
      </div>
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a method +', ru: 'Добавить методику +' })}</button></Toolbar>
      <Empty show={!items.length} />
      {tags.length > 1 && <TagFilter tags={tags} all={items.length} chosen={tag} choose={setWanted} nameOf={nameOf} />}
      {items.length > 0 && (
        <div className="box">
          <ul className="points methods">
            {shown.map((m) => {
              const on = m.id === openId
              return (
                <li key={m.id} className={(on ? 'on' : '') + (m.visible === 'private' || m.draft ? ' secret' : '')}>
                  <h3 className="name">
                    <button aria-expanded={on} onClick={() => setOpenId(on ? null : m.id)}>
                      <i aria-hidden="true" />
                      <span className="what"><span>{t(m.name)}</span> <small className="labels"><span>{t(nameOf(m.tag))}</span></small></span>
                      <span className="sign" aria-hidden="true" />
                    </button>
                  </h3>
                  {on && (
                    <div className="inside">
                      <p className="prose">{t(m.text)}</p>
                      <Source book={t(m.book)} author={t(m.author)} year={m.year ? t(m.year) : ''} />
                      <Controls item={m} name={t(m.name)} put={put} edit={() => open(m)} />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}

/** The tag the section opens on, so that the list stays short. */
const FIRST = 'body'
const OPTIONAL: L = { en: 'Optional.', ru: 'Необязательно.' }

function Source({ book, author, year }: { book: string; author: string; year: string }) {
  const { t } = useI18n()
  if (!book && !author) return null
  return (
    <p className="source">
      {book ? <>{t({ en: 'From the book', ru: 'Из книги' })} <cite>{book}</cite>{author && `, ${author}`}{year && `, ${year}`}</> : `${t({ en: 'Author:', ru: 'Автор:' })} ${author}`}
    </p>
  )
}
