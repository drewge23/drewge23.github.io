import { useState, type CSSProperties } from 'react'
import type { Book, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Text } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, NEEDS_NAME, newId, outside, readLink, split, Toolbar, useOwner } from '../../ui/entries'

const COVERS = ['var(--pink)', 'var(--yellow)', 'var(--mint)', 'var(--purple)', 'var(--orange)', 'var(--white)']
/** Same book, same look, wherever it lies in the pile. */
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)

export function Books() {
  const { t } = useI18n()
  const { items, put, remove } = useList('books')
  const edit = useEditor()
  const owner = useOwner()
  const [openId, setOpenId] = useState<string | null>(null)

  const open = (b?: Book) =>
    edit({
      title: b?.title ?? { en: 'Add a book', ru: 'Добавить книгу' },
      values: { ...split(b?.title, 'title'), ...split(b?.author, 'author'), ...split(b?.text, 'text'), url: b?.url ?? '', visible: b?.visible ?? 'private' },
      fields: () => [
        ...both('title', { en: 'Title', ru: 'Название' }), ...both('author', { en: 'Author', ru: 'Автор' }),
        ...both('text', { en: 'Why read it', ru: 'Почему стоит читать' }, 'area'), LINK, VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'title').en ? badLink(v) : NEEDS_NAME),
      onSave: (v) => {
        const id = b?.id ?? newId()
        put({ id, title: readBoth(v, 'title'), author: readBoth(v, 'author'), text: readBoth(v, 'text'), url: readLink(v), visible: v.visible as Visibility })
        setOpenId(id)
      },
      remove: b && { label: DELETE, run: () => remove(b, b.title) },
    })

  const piles = Math.min(3, Math.ceil(items.length / 8)), high = Math.ceil(items.length / piles)
  return (
    <section className="part" aria-labelledby="books-h">
      <div>
        <h2 id="books-h"><Text id="books.title" /></h2>
        <p><Text id="books.lead" /></p>
      </div>
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a book +', ru: 'Добавить книгу +' })}</button></Toolbar>
      <Empty show={!items.length} />
      {items.length > 0 && (
        <div className="piles">
          {Array.from({ length: piles }, (_, n) => (
            <ul key={n} className="pile" aria-label={`${t({ en: 'Pile', ru: 'Стопка' })} ${n + 1}`}>
              {items.slice(n * high, (n + 1) * high).map((b, i) => {
                // most books are just a title: there is nothing to open then
                const more = !!t(b.text) || !!b.url, can = more || owner, on = can && b.id === openId, h = hash(b.id)
                const name = <><b>{t(b.title)}</b>{t(b.author) && <small>{t(b.author)}</small>}</>
                return (
                  <li key={b.id} className={b.visible === 'private' || b.draft ? 'hidden-book' : ''} style={{ '--cover': COVERS[(n * high + i) % COVERS.length], '--w': 88 + (h % 4) * 4 + '%', '--x': ((h >> 3) % 5) * 25 + '%' } as CSSProperties}>
                    {can ? <button className="spine" aria-expanded={on} onClick={() => setOpenId(on ? null : b.id)}>{name}</button> : <div className="spine">{name}</div>}
                    {on && (
                      <div className="page">
                        {t(b.text) && <p className="prose">{t(b.text)}</p>}
                        {b.url && <a href={b.url} {...outside}>{t({ en: 'More about the book', ru: 'Подробнее о книге' })}</a>}
                        <Controls item={b} name={t(b.title)} put={put} edit={() => open(b)} />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      )}
    </section>
  )
}
