import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Book, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Text } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, NEEDS_NAME, newId, outside, readLink, split, Toolbar, useOwner, YEAR } from '../../ui/entries'
import { TagFilter } from '../../ui/TagFilter'
import { inUse, nameOf, readTags, TAGS } from './tags'

/** The tag the pile opens on, so that it isn't too much at once. `null` = all of them. */
const FIRST = 'fiction'
const COVERS = ['var(--pink)', 'var(--yellow)', 'var(--mint)', 'var(--purple)', 'var(--orange)', 'var(--white)']
/** Same book, same look, wherever it lies in the pile. */
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)

export function Books() {
  const { t } = useI18n()
  const { items, put, remove } = useList('books')
  const edit = useEditor()
  const [openId, setOpenId] = useState<string | null>(null)
  const [wanted, setWanted] = useState<string | null>(FIRST)

  const tags = inUse(items)
  // no book has this tag (any more): show all of them
  const tag = tags.some((x) => x.tag === wanted) ? wanted : null
  const shown = tag ? items.filter((b) => b.tags?.includes(tag)) : items
  const cover = (b: Book) => COVERS[items.indexOf(b) % COVERS.length]
  const book = items.find((b) => b.id === openId)
  const row = book && shown.includes(book) ? shown : items

  const open = (b?: Book) =>
    edit({
      title: b?.title ?? { en: 'Add a book', ru: 'Добавить книгу' },
      values: { ...split(b?.title, 'title'), ...split(b?.author, 'author'), ...split(b?.year, 'year'), ...split(b?.text, 'text'), tags: (b?.tags ?? []).map((x) => t(nameOf(x))).join(', '), url: b?.url ?? '', visible: b?.visible ?? 'private' },
      fields: () => [
        ...both('title', { en: 'Title', ru: 'Название' }), ...both('author', { en: 'Author', ru: 'Автор' }), ...YEAR,
        ...both('text', { en: 'Description', ru: 'Описание' }, 'area'),
        { key: 'tags', label: { en: 'Tags', ru: 'Теги' }, hint: {
          en: `Separated by commas. There are: ${Object.values(TAGS).map((x) => x.en).join(', ')}. You can type your own.`,
          ru: `Через запятую. Уже есть: ${Object.values(TAGS).map((x) => x.ru).join(', ')}. Можно написать свой.`,
        } },
        LINK, VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'title').en ? badLink(v) : NEEDS_NAME),
      onSave: (v) => {
        const id = b?.id ?? newId(), now = readTags(v.tags)
        // stays in sight when it doesn't have the tag on screen
        if (tag && !now.includes(tag)) setWanted(now[0] ?? null)
        put({ id, title: readBoth(v, 'title'), author: readBoth(v, 'author'), year: readBoth(v, 'year'), text: readBoth(v, 'text'), tags: now, url: readLink(v), visible: v.visible as Visibility })
      },
      remove: b && { label: DELETE, run: () => remove(b, b.title) },
    })

  const piles = Math.max(1, Math.min(3, Math.ceil(shown.length / 8))), high = Math.ceil(shown.length / piles)
  return (
    <section className="part" aria-labelledby="books-h">
      <div>
        <h2 id="books-h"><Text id="books.title" /></h2>
        <p><Text id="books.lead" /></p>
      </div>
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a book +', ru: 'Добавить книгу +' })}</button></Toolbar>
      <Empty show={!items.length} />
      {tags.length > 0 && <TagFilter tags={tags} all={items.length} chosen={tag} choose={setWanted} nameOf={nameOf} />}
      {items.length > 0 && (
        <div className="piles">
          {Array.from({ length: piles }, (_, n) => (
            <ul key={n} className="pile" aria-label={`${t({ en: 'Pile', ru: 'Стопка', he: 'ערימה', fr: 'Pile' })} ${n + 1}`}>
              {shown.slice(n * high, (n + 1) * high).map((b) => {
                const h = hash(b.id)
                return (
                  <li key={b.id} className={b.visible === 'private' || b.draft ? 'hidden-book' : ''} style={{ '--cover': cover(b), '--w': 88 + (h % 4) * 4 + '%', '--x': ((h >> 3) % 5) * 25 + '%' } as CSSProperties}>
                    <button className="spine" aria-haspopup="dialog" onClick={() => setOpenId(b.id)}><b>{t(b.title)}</b>{t(b.author) && <small>{t(b.author)}</small>}</button>
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      )}
      {book && (
        <OpenBook
          book={book} cover={cover(book)} at={row.indexOf(book) + 1} of={row.length} close={() => setOpenId(null)}
          flip={row.length > 1 ? (step) => setOpenId(row[(row.indexOf(book) + step + row.length) % row.length].id) : undefined}
          controls={<Controls item={book} name={t(book.title)} put={put} edit={() => open(book)} />}
        />
      )}
    </section>
  )
}

/** One book in the middle of the screen, with the next and the previous one at hand. */
function OpenBook({ book, cover, at, of, flip, close, controls }: { book: Book; cover: string; at: number; of: number; flip?: (step: number) => void; close: () => void; controls: React.ReactNode }) {
  const { t } = useI18n()
  const owner = useOwner()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current!.showModal() }, [])
  const text = t(book.text), by = [t(book.author), book.year && t(book.year)].filter(Boolean).join(', ')
  return (
    <dialog
      ref={ref} className="open-book" aria-labelledby="open-book-h" onClose={close}
      onClick={(e) => { if (e.target === ref.current) ref.current!.close() }}
      onKeyDown={(e) => {
        const side = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (side) flip?.(document.documentElement.dir === 'rtl' ? -side : side)
      }}
    >
      <div className="leaf">
        <button className="shut" aria-label={t({ en: 'Close', ru: 'Закрыть', he: 'סגירה', fr: 'Fermer' })} onClick={() => ref.current!.close()}>×</button>
        {flip && <button className="turn-back" onClick={() => flip(-1)} aria-label={t({ en: 'Previous book', ru: 'Предыдущая книга', he: 'הספר הקודם', fr: 'Livre précédent' })}><span className="arrow">←</span></button>}
        <article key={book.id} aria-live="polite">
          <h2 id="open-book-h" style={{ background: cover }}>{t(book.title)}</h2>
          {by && <p className="by">{by}</p>}
          {(book.tags?.length ?? 0) > 0 && <p className="labels">{book.tags!.map((x) => <span key={x}>{t(nameOf(x))}</span>)}</p>}
          <p className={'prose' + (text ? '' : ' hint')}>{text || (owner
            ? t({ en: 'No description yet. Press the pencil to write one.', ru: 'Описания пока нет. Нажми на карандаш, чтобы его написать.' })
            : t({ en: 'I haven’t written about this one yet.', ru: 'Про эту книгу я пока ничего не написал.', he: 'עוד לא כתבתי על הספר הזה.', fr: 'Je n’ai encore rien écrit sur celui-ci.' }))}</p>
          {book.url && <a href={book.url} {...outside}>{t({ en: 'More about the book', ru: 'Подробнее о книге', he: 'עוד על הספר', fr: 'En savoir plus sur le livre' })}</a>}
          {controls}
        </article>
        {flip && <button className="turn-on" onClick={() => flip(1)} aria-label={t({ en: 'Next book', ru: 'Следующая книга', he: 'הספר הבא', fr: 'Livre suivant' })}><span className="arrow">→</span></button>}
        <p className="mono count">{at} / {of}</p>
      </div>
    </dialog>
  )
}
