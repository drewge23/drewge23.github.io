import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Pencil } from '../../ui/bits'
import { both, readBoth, split, useEditor } from '../../ui/Editor'
import { outside, useOwner } from '../../ui/entries'
import { toLink } from '../overview/link'

/** A web address, or a file in public/uploads. */
const place = (s: string) => (/^\/uploads\/[\w.-]+$/.test(s.trim()) ? s.trim() : toLink(s))

/** Andrei's own book, to download. Visitors see it once there is a link to the file. */
export function OwnBook() {
  const { t } = useI18n()
  const { text, raw, update } = useContent()
  const owner = useOwner()
  const edit = useEditor()
  const url = text('book.url'), size = text('book.size'), about = text('book.text')
  if (!url && !owner) return null
  const same = (s: string) => ({ en: s.trim(), ru: s.trim() })
  const open = () =>
    edit({
      title: { en: 'My book', ru: 'Моя книга', he: 'הספר שלי', fr: 'Mon livre' },
      values: { ...split(raw('book.title'), 'title'), ...split(raw('book.text'), 'text'), url, size },
      fields: () => [
        ...both('title', { en: 'Title', ru: 'Название' }), ...both('text', { en: 'A few words about it', ru: 'Пара слов о ней' }, 'area'),
        { key: 'url', label: { en: 'Link to the file', ru: 'Ссылка на файл' }, hint: { en: 'Visitors see the book once this is filled in.', ru: 'Гости увидят книгу, когда здесь появится ссылка.' } },
        { key: 'size', label: { en: 'Format and size', ru: 'Формат и размер' }, hint: { en: 'Optional, such as “PDF, 24 MB”.', ru: 'Необязательно, например «PDF, 24 МБ».' } },
      ],
      check: (v) =>
        !readBoth(v, 'title').en ? { en: 'The book needs a title.', ru: 'Книге нужно название.' }
        : v.url.trim() && !place(v.url) ? { en: 'That doesn’t look like a link.', ru: 'Это не похоже на ссылку.' }
        : null,
      onSave: (v) => update((c) => ({
        texts: { ...c.texts, 'book.title': readBoth(v, 'title'), 'book.text': readBoth(v, 'text'), 'book.url': same(place(v.url) ?? ''), 'book.size': same(v.size) },
      })),
    })
  return (
    <section className="box own-book" aria-labelledby="own-book-h">
      <svg viewBox="0 0 90 110" aria-hidden="true">
        <g stroke="#111" strokeWidth="3" strokeLinejoin="round">
          <path d="M14 14h66v90H14z" fill="#111" /><path d="M8 8h66v90H8z" fill="var(--purple)" /><path d="M8 8h11v90H8z" fill="var(--pink)" /><path d="M31 28h31v17H31z" fill="var(--yellow)" />
        </g>
      </svg>
      <div>
        <h2 id="own-book-h">{text('book.title')}{owner && <Pencil label={text('book.title')} onClick={open} />}</h2>
        {about && <p className="prose">{about}</p>}
        {url
          ? <a className="btn save" href={url} {...outside}>{t({ en: 'Download', ru: 'Скачать', he: 'הורדה', fr: 'Télécharger' })}{size && ` (${size})`}</a>
          : <p className="hint">{t({ en: 'No link to the file yet, so visitors don’t see this block.', ru: 'Ссылки на файл пока нет, поэтому гости этот блок не видят.' })}</p>}
      </div>
    </section>
  )
}
