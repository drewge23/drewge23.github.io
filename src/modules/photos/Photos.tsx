import { useEffect, useId, useRef, useState } from 'react'
import type { Photo, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useProgress } from '../../core/progress'
import { both, readBoth, toJpeg, useEditor, VISIBILITY, type Field } from '../../ui/Editor'
import { Controls, DELETE, newId, split } from '../../ui/entries'

/** "Me" mode reads both folders through the dev server; the published site has only the public one. */
const src = (p: Photo) => (import.meta.env.DEV ? '/__me/photo/' : '/uploads/photos/') + p.file

export const YEARS: Field = {
  key: 'years', label: { en: 'Years', ru: 'Годы' },
  hint: { en: 'Optional. Such as 2019, 2015–2019, or 2023– if it still goes on. The newest come first.', ru: 'Необязательно. Например, 2019, 2015–2019 или 2023–, если это продолжается. Сначала показывается самое новое.' },
}

const ON_GLOBE = { en: 'Optional. With a year, the photo is also under the globe; without one, only on it.', ru: 'Необязательно. С годом фото будет и под глобусом, без года останется только на нём.' }

/** A few photos; the big view leafs through `all` of them. */
export function Gallery({ items, all }: { items: Photo[]; all: Photo[] }) {
  const { t } = useI18n()
  const { put, remove } = useList('photos')
  const edit = useEditor()
  const [openId, setOpenId] = useState<string | null>(null)
  const at = all.findIndex((p) => p.id === openId)

  const nameOf = (p: Photo) => t(p.caption) || t({ en: 'Photo', ru: 'Фото', he: 'תמונה', fr: 'Photo' })
  const change = (p: Photo) =>
    edit({
      title: { en: 'Photo', ru: 'Фото', he: 'תמונה', fr: 'Photo' },
      values: { ...split(p.caption, 'caption'), years: p.date, visible: p.visible },
      fields: () => [...both('caption', { en: 'Caption', ru: 'Подпись' }), p.country ? { ...YEARS, hint: ON_GLOBE } : YEARS, VISIBILITY],
      onSave: (v) => put({ ...p, caption: readBoth(v, 'caption'), date: v.years.trim(), visible: v.visible as Visibility }),
      remove: { label: DELETE, run: () => remove(p, { en: p.caption.en || 'photo', ru: p.caption.ru || 'фото' }) },
    })

  return (
    <>
      <ul className="photos">
        {items.map((p) => (
          <li key={p.id}>
            <button className={'photo' + (p.visible === 'private' ? ' secret' : '')} aria-label={`${t({ en: 'Open', ru: 'Открыть', he: 'לפתוח', fr: 'Ouvrir' })}: ${nameOf(p)}`} onClick={() => setOpenId(p.id)}>
              <img src={src(p)} alt="" loading="lazy" />
              {t(p.caption) && <span>{t(p.caption)}</span>}
            </button>
            <Controls item={p} name={nameOf(p)} put={put} edit={() => change(p)} />
          </li>
        ))}
      </ul>
      {at >= 0 && (
        <Viewer
          url={src(all[at])} alt={nameOf(all[at])} line={[t(all[at].caption), all[at].date].filter(Boolean).join(' · ')}
          flip={all.length > 1 ? (step) => setOpenId(all[(at + step + all.length) % all.length].id) : undefined}
          close={() => setOpenId(null)}
        />
      )}
    </>
  )
}

/** Upload button for "me" mode. New photos stay private unless "Everyone" is chosen first. */
export function Adder({ country }: { country?: string }) {
  const { t } = useI18n()
  const { items: known, put } = useList('photos')
  const { say } = useProgress()
  const input = useRef<HTMLInputElement>(null)
  const label = useId()
  const [left, setLeft] = useState(0)
  const [visible, setVisible] = useState<Visibility>('private')

  const add = async (files: File[]) => {
    setLeft(files.length)
    const have = new Set(known.map((p) => p.file))
    let failed = 0, twice = 0
    for (const picture of files) {
      try {
        const res = await fetch('/__me/photo', { method: 'PUT', headers: { 'x-me': '1' }, body: await toJpeg(picture) })
        if (!res.ok) throw new Error(String(res.status))
        const { file } = (await res.json()) as { file: string }
        const old = known.find((p) => p.file === file)
        if (country && old && old.country !== country) put({ ...old, country })
        else if (have.has(file)) twice++
        else put({ id: newId(), file, caption: { en: '', ru: '' }, date: '', visible, ...(country && { country }) }, true)
        have.add(file)
      } catch {
        failed++
      }
      setLeft((n) => n - 1)
    }
    if (failed) say({ en: `${failed} could not be read. Try JPG or PNG.`, ru: `Не удалось открыть: ${failed}. Попробуй JPG или PNG.` })
    else if (twice) say({ en: `Already here: ${twice}`, ru: `Уже есть: ${twice}` })
  }

  return (
    <div className="adding">
      <div className="toolbar">
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = '' }} />
        <button className="btn save" disabled={left > 0} onClick={() => input.current!.click()}>
          {left ? t({ en: `Adding, ${left} left`, ru: `Добавляю, осталось ${left}` }) : t({ en: 'Add photos +', ru: 'Добавить фото +' })}
        </button>
        <span id={label}>{t({ en: 'New photos are for:', ru: 'Новые фото видят:' })}</span>
        <div className="seg" role="group" aria-labelledby={label}>
          {VISIBILITY.options!.map((o) => (
            <button key={o.id} aria-pressed={visible === o.id} disabled={left > 0} onClick={() => setVisible(o.id as Visibility)}>{t(o.label)}</button>
          ))}
        </div>
      </div>
      <p className="hint">{t({
        en: '“Everyone” takes effect when you publish the site. After that a copy stays in its public history on GitHub, even if you hide or delete the photo.',
        ru: '«Все» сработает, когда ты опубликуешь сайт. После этого копия останется в открытой истории на GitHub, даже если фото скрыть или удалить.',
      })}</p>
    </div>
  )
}

function Viewer({ url, alt, line, flip, close }: { url: string; alt: string; line: string; flip?: (step: number) => void; close: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current!.showModal() }, [])
  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-label={alt}
      onClose={close}
      onClick={(e) => { if (e.target === ref.current) ref.current!.close() }}
      onKeyDown={(e) => {
        const side = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (side) flip?.(document.documentElement.dir === 'rtl' ? -side : side)
      }}
    >
      <figure>
        <img src={url} alt={alt} />
        {line && <figcaption>{line}</figcaption>}
        <div className="toolbar">
          {flip && (
            <div className="toolbar">
              <button className="btn" onClick={() => flip(-1)} aria-label={t({ en: 'Previous photo', ru: 'Предыдущее фото', he: 'התמונה הקודמת', fr: 'Photo précédente' })}><span className="arrow">←</span></button>
              <button className="btn" onClick={() => flip(1)} aria-label={t({ en: 'Next photo', ru: 'Следующее фото', he: 'התמונה הבאה', fr: 'Photo suivante' })}><span className="arrow">→</span></button>
            </div>
          )}
          <button className="btn" onClick={() => ref.current!.close()}>{t({ en: 'Close', ru: 'Закрыть', he: 'סגירה', fr: 'Fermer' })}</button>
        </div>
      </figure>
    </dialog>
  )
}
