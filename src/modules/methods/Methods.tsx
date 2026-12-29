import { useState } from 'react'
import type { Method } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { Pencil, Text } from '../../ui/bits'
import { both, readBoth, useEditor } from '../../ui/Editor'
import { DELETE, NEEDS_NAME, newId, split, Toolbar, YEAR } from '../../ui/entries'
import { TagFilter } from '../../ui/TagFilter'
import { inUse } from '../books/tags'
import { nameOf, readTags, TAGS } from './tags'

/** Methods that helped Andrei: one line each, pressing it opens the description. Only in "me" mode, never published. */
export function Methods() {
  const { t } = useI18n()
  const { items, put, remove } = useList('methods')
  const edit = useEditor()
  const [openId, setOpenId] = useState<string | null>(null)
  /** null = all of them. */
  const [wanted, setWanted] = useState<string | null>(FIRST)

  const tags = inUse(items)
  // nothing has this tag (any more): show the one with the most methods
  const tag = wanted === null || tags.some((x) => x.tag === wanted) ? wanted : tags[0]?.tag ?? null
  const shown = tag ? items.filter((m) => m.tags.includes(tag)) : items

  const open = (m?: Method) => {
    const used = tags.map((x) => x.tag)
    const names = [...new Set([...Object.keys(TAGS), ...used])].map(nameOf)
    edit({
      title: m?.name ?? { en: 'Add a method', ru: 'Добавить методику' },
      values: { ...split(m?.name, 'name'), tags: m?.tags.map((x) => t(nameOf(x))).join(', ') ?? '', ...split(m?.text, 'text'), ...split(m?.book, 'book'), ...split(m?.author, 'author'), ...split(m?.year, 'year') },
      fields: () => [
        ...both('name', { en: 'Name', ru: 'Название' }),
        { key: 'tags', label: { en: 'Tags', ru: 'Теги' }, hint: {
          en: `One or more, separated by commas. There are: ${names.map((x) => x.en).join(', ')}. You can type your own.`,
          ru: `Один или несколько, через запятую. Уже есть: ${names.map((x) => x.ru).join(', ')}. Можно написать свой.`,
        } },
        ...both('text', { en: 'Description', ru: 'Описание' }, 'area'),
        ...both('book', { en: 'Book it’s from', ru: 'Из какой книги' }, 'text', OPTIONAL),
        ...both('author', { en: 'Author', ru: 'Автор' }, 'text', OPTIONAL),
        ...YEAR,
      ],
      check: (v) => (!readBoth(v, 'name').en ? NEEDS_NAME
        : !readTags(v.tags).length ? { en: 'Give it a tag.', ru: 'Нужен тег.' }
        : !readBoth(v, 'text').en ? { en: 'Write a description.', ru: 'Нужно описание.' } : null),
      onSave: (v) => {
        const now = readTags(v.tags, used)
        // stays in sight when it doesn't have the tag on screen
        if (tag && !now.includes(tag)) setWanted(now[0])
        put({ id: m?.id ?? newId(), name: readBoth(v, 'name'), tags: now, text: readBoth(v, 'text'), book: readBoth(v, 'book'), author: readBoth(v, 'author'), year: readBoth(v, 'year') })
      },
      remove: m && { label: DELETE, run: () => remove(m, m.name) },
    })
  }

  return (
    <section className="part" aria-labelledby="methods-h">
      <div>
        <h2 id="methods-h"><Text id="methods.title" /></h2>
        <p><Text id="methods.lead" area /></p>
        <p className="note only-me">{t({ en: 'Only you see this part.', ru: 'Эту часть видишь только ты.' })}</p>
      </div>
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a method +', ru: 'Добавить методику +' })}</button></Toolbar>
      {tags.length > 1 && <TagFilter tags={tags} all={items.length} chosen={tag} choose={setWanted} nameOf={nameOf} />}
      {items.length > 0 && (
        <div className="box">
          <ul className="points methods">
            {shown.map((m) => {
              const on = m.id === openId
              return (
                <li key={m.id} className={on ? 'on' : ''}>
                  <h3 className="name">
                    <button aria-expanded={on} onClick={() => setOpenId(on ? null : m.id)}>
                      <i aria-hidden="true" />
                      <span className="what"><span>{t(m.name)}</span> <small className="labels">{m.tags.map((x) => <span key={x}>{t(nameOf(x))}</span>)}</small></span>
                      <span className="sign" aria-hidden="true" />
                    </button>
                  </h3>
                  {on && (
                    <div className="inside">
                      <p className="prose">{t(m.text)}</p>
                      <Source book={t(m.book)} author={t(m.author)} year={m.year ? t(m.year) : ''} />
                      <div className="owner-row"><Pencil label={t(m.name)} onClick={() => open(m)} /></div>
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
