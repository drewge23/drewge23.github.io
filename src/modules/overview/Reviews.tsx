import { useState } from 'react'
import type { Review, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useMedia } from '../../core/media'
import { Text } from '../../ui/bits'
import { both, readBoth, split, useEditor, VISIBILITY } from '../../ui/Editor'
import { Controls, DELETE, newId, useOwner } from '../../ui/entries'

const TINT = ['var(--white)', 'var(--yellow)', 'var(--mint)', 'var(--purple)']
const three = matchMedia('(min-width: 900px)')
const two = matchMedia('(min-width: 600px)')

/** A row of three; the arrows bring the next three. After the last review the queue starts again. */
export function Reviews() {
  const { t } = useI18n()
  const owner = useOwner()
  const { items, put, remove } = useList('reviews')
  const edit = useEditor()
  const [first, setFirst] = useState(0)
  const [wide, middle] = [useMedia(three), useMedia(two)]
  const room = wide ? 3 : middle ? 2 : 1
  if (!items.length && !owner) return null

  const by = (x: Review) => (typeof x.author === 'string' ? x.author : t(x.author))
  const more = items.length > room
  const start = more ? first % items.length : 0
  const row = items.slice(0, room).map((_, i) => (start + i) % items.length)
  const flip = (step: number) => setFirst((start + step + items.length * room) % items.length)
  const open = (x?: Review) =>
    edit({
      title: x ? { en: 'Edit review', ru: 'Изменить отзыв' } : { en: 'Add a review', ru: 'Добавить отзыв' },
      values: { ...split(x?.text, 'text'), ...split(typeof x?.author === 'string' ? { en: x.author, ru: x.author } : x?.author, 'author'), ...split(x?.about, 'about'), visible: x?.visible ?? 'private' },
      fields: () => [
        ...both('text', { en: 'Review', ru: 'Отзыв' }, 'area'),
        ...both('author', { en: 'Student’s name', ru: 'Имя ученика' }, 'text', { en: 'As the student agreed to be shown.', ru: 'Так, как ученик разрешил подписать.' }),
        ...both('about', { en: 'What you taught', ru: 'Чему учился' }),
        VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'text').en ? null : { en: 'The review is empty.', ru: 'Отзыв пустой.' }),
      onSave: (v) => {
        put({ id: x?.id ?? newId(), text: readBoth(v, 'text'), author: readBoth(v, 'author'), about: readBoth(v, 'about'), visible: v.visible as Visibility })
        if (!x) setFirst(items.length) // show the new one
      },
      remove: x && { label: DELETE, run: () => remove(x, by(x) ? { en: by(x), ru: by(x) } : { en: 'review', ru: 'отзыв' }) },
    })

  return (
    <section className="reviews" aria-labelledby="reviews-h">
      <header>
        <h2 id="reviews-h"><Text id="overview.reviews" /></h2>
        {more && (
          <div className="deck-nav">
            <button className="btn" onClick={() => flip(-room)} aria-label={t({ en: 'Previous reviews', ru: 'Предыдущие отзывы', he: 'הביקורות הקודמות', fr: 'Avis précédents' })}><span className="arrow">←</span></button>
            <button className="btn" onClick={() => flip(room)} aria-label={t({ en: 'Next reviews', ru: 'Следующие отзывы', he: 'הביקורות הבאות', fr: 'Avis suivants' })}><span className="arrow">→</span></button>
          </div>
        )}
      </header>
      {items.length ? (
        <ul className="decks" style={{ '--room': room } as React.CSSProperties} aria-live="polite">
          {row.map((at, i) => {
            const r = items[at]
            return (
              <li key={`${start} ${r.id}`} className="deck">
                <blockquote className={r.visible === 'private' ? 'secret' : ''} style={{ background: TINT[at % TINT.length], animationDelay: `${i * 60}ms` }}>
                  <p>{t(r.text)}</p>
                  <footer>
                    {[by(r), t(r.about)].filter(Boolean).join(' · ')}
                    <Controls item={r} name={by(r) || t({ en: 'Review', ru: 'Отзыв' })} put={put} edit={() => open(r)} />
                  </footer>
                </blockquote>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="note">{t({ en: 'No reviews yet. Visitors don’t see this section until there is one.', ru: 'Отзывов пока нет. Пока их нет, гости этот раздел не видят.' })}</p>
      )}
      {owner && <div className="toolbar"><button className="btn save" onClick={() => open()}>{t({ en: 'Add a review +', ru: 'Добавить отзыв +' })}</button></div>}
    </section>
  )
}
