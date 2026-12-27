import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useI18n, type L } from '../core/i18n'

export type Values = Record<string, string>
export type Field = {
  key: string
  label: L
  type?: 'text' | 'area' | 'pick' | 'image'
  hint?: L
  rows?: number
  /** For 'pick'. */
  options?: { id: string; label: L; color?: string }[]
}
export type EditRequest = {
  title: L
  values: Values
  /** A function, because fields can depend on earlier answers. */
  fields: (v: Values) => Field[]
  /** Return a message to stop the save. */
  check?: (v: Values) => L | null
  onSave: (v: Values) => void
  remove?: { label: L; run: () => void }
}

export const VISIBILITY: Field = {
  key: 'visible',
  label: { en: 'Who can see it?', ru: 'Кто это видит?' },
  type: 'pick',
  options: [
    { id: 'private', label: { en: 'Only me', ru: 'Только я' } },
    { id: 'public', label: { en: 'Everyone', ru: 'Все' }, color: 'var(--mint)' },
  ],
}
export const both = (key: string, label: L, type: Field['type'] = 'text', hint?: L): Field[] => [
  { key: key + '.en', type, hint, label: { en: `${label.en} (English)`, ru: `${label.ru} (по-английски)` } },
  { key: key + '.ru', type, hint, label: { en: `${label.en} (Russian)`, ru: `${label.ru} (по-русски)` } },
  { key: key + '.he', type, hint, label: { en: `${label.en} (Hebrew)`, ru: `${label.ru} (на иврите)` } },
  { key: key + '.fr', type, hint, label: { en: `${label.en} (French)`, ru: `${label.ru} (по-французски)` } },
]
/** The same text, ready for the fields of `both`. */
export const split = (l: L | undefined, key: string): Values => ({ [key + '.en']: l?.en ?? '', [key + '.ru']: l?.ru ?? '', [key + '.he']: l?.he ?? '', [key + '.fr']: l?.fr ?? '' })
/** One language filled in is enough: it stands in for the others. */
export const readBoth = (v: Values, key: string): L => {
  const [en, ru, he, fr] = ['en', 'ru', 'he', 'fr'].map((l) => v[`${key}.${l}`].trim())
  return { en: en || ru || he || fr, ru: ru || en || he || fr, ...(he && { he }), ...(fr && { fr }) }
}

const Ctx = createContext<((r: EditRequest) => void) | null>(null)
/** Opens the one edit window every module shares. */
export const useEditor = () => useContext(Ctx)!

export function EditorProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<EditRequest | null>(null)
  return (
    <Ctx.Provider value={setRequest}>
      {children}
      {request && <Editor request={request} close={() => setRequest(null)} />}
    </Ctx.Provider>
  )
}

/** Shrinks a photo so it fits in storage. */
async function draw(file: File, max: number) {
  const bitmap = await createImageBitmap(file)
  const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * k)
  canvas.height = Math.round(bitmap.height * k)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas
}
const shrink = async (file: File) => (await draw(file, 900)).toDataURL('image/jpeg', 0.85)
/** Re-drawing also drops hidden data such as where a photo was taken. */
export const toJpeg = async (file: File, max = 1600): Promise<Blob> => {
  const canvas = await draw(file, max)
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('empty'))), 'image/jpeg', 0.82))
}

function Editor({ request, close }: { request: EditRequest; close: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(request.values)
  const [error, setError] = useState<L | null>(null)

  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal()
  }, [])

  // A pick whose options changed (skill levels vs language levels) falls back to the first one.
  const values = { ...draft }
  const fields = request.fields(values)
  for (const f of fields) if (f.type === 'pick' && !f.options!.some((o) => o.id === values[f.key])) values[f.key] = f.options![0].id

  const set = (key: string, value: string) => {
    setDraft({ ...values, [key]: value })
    setError(null)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const problem = request.check?.(values) ?? null
    if (problem) return setError(problem)
    request.onSave(values)
    close()
  }

  return (
    <dialog ref={ref} aria-labelledby="editor-h" onClose={close}>
      <form onSubmit={submit}>
        <h2 id="editor-h">{t(request.title)}</h2>
        {fields.map((f) => {
          const id = 'edit-' + f.key
          if (f.type === 'pick')
            return (
              <fieldset key={f.key}>
                <legend>{t(f.label)}</legend>
                {f.options!.map((o) => (
                  <label key={o.id} className="pick" style={values[f.key] === o.id ? { background: o.color ?? 'var(--yellow)' } : undefined}>
                    <input type="radio" name={id} checked={values[f.key] === o.id} onChange={() => set(f.key, o.id)} />
                    {t(o.label)}
                  </label>
                ))}
              </fieldset>
            )
          return (
            <div className="field" key={f.key}>
              <label htmlFor={id}>{t(f.label)}</label>
              {f.type === 'area' ? (
                <textarea id={id} dir="auto" rows={f.rows ?? 3} value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} />
              ) : f.type === 'image' ? (
                <>
                  <input
                    id={id}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file)
                        shrink(file).then(
                          (data) => set(f.key, data),
                          () => setError({ en: 'This picture can’t be read. Try a JPG or PNG.', ru: 'Не получилось открыть картинку. Попробуй JPG или PNG.' }),
                        )
                    }}
                  />
                  {values[f.key] && <img className="thumb" src={values[f.key]} alt="" />}
                </>
              ) : (
                <input id={id} dir="auto" type="text" value={values[f.key]} onChange={(e) => set(f.key, e.target.value)} />
              )}
              {f.hint && <p className="hint">{t(f.hint)}</p>}
            </div>
          )
        })}
        {error && <p className="error" role="alert">{t(error)}</p>}
        <div className="actions">
          <button className="btn save">{t({ en: 'Save', ru: 'Сохранить' })}</button>
          <button type="button" className="btn" onClick={close}>{t({ en: 'Cancel', ru: 'Отмена' })}</button>
          {request.remove && (
            <button type="button" className="link" onClick={() => { request.remove!.run(); close() }}>{t(request.remove.label)}</button>
          )}
        </div>
      </form>
    </dialog>
  )
}
