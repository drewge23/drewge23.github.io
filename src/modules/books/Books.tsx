import { useState, type CSSProperties } from 'react'
import type { Book, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Text } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, NEEDS_NAME, newId, outside, readLink, split, Toolbar, useOwner } from '../../ui/entries'

const COVERS = ['var(--pink)', 'var(--yellow)', 'var(--mint)', 'var(--purple)', 'var(--orange)', 'var(--white)']
/** Same book, same look, wherever it stands on the shelf. */
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)

export function Books() {
  const { t } = useI18n()
  const { items, put, remove } = useList('books')
  const edit = useEditor()
  const owner = useOwner()
  const [openId, setOpenId] = useState<string | null>(null)
  const book = items.find((b) => b.id === openId) ?? items[0]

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

  if (!items.length && !owner) return null
  return (
    <section className="part" aria-labelledby="books-h">
      <div>
        <h2 id="books-h"><Text id="books.title" /></h2>
        <p><Text id="books.lead" /></p>
      </div>
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a book +', ru: 'Добавить книгу +' })}</button></Toolbar>
      <Empty show={!items.length} />
      {book && (
        <div className="library">
          <ul className="shelf" aria-label={t({ en: 'Shelf', ru: 'Полка' })}>
            {items.map((b, i) => (
              <li key={b.id}>
                <button
                  aria-pressed={b === book}
                  className={b.visible === 'private' || b.draft ? 'hidden-book' : ''}
                  style={{ background: COVERS[i % COVERS.length], '--h': 208 + (hash(b.id) % 5) * 14 + 'px' } as CSSProperties}
                  onClick={() => setOpenId(b.id)}
                >
                  <span>{t(b.title)}</span>
                </button>
              </li>
            ))}
          </ul>
          <article className="box book" aria-live="polite">
            <h3 className="name">{t(book.title)}</h3>
            <p>{t(book.author)}</p>
            {t(book.text) && <p className="prose">{t(book.text)}</p>}
            {book.url && <a href={book.url} {...outside}>{t({ en: 'More about the book', ru: 'Подробнее о книге' })}</a>}
            <Controls item={book} name={t(book.title)} put={put} edit={() => open(book)} />
          </article>
        </div>
      )}
    </section>
  )
}
