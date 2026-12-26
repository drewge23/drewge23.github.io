import { lazy, useState } from 'react'
import type { Point, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, NEEDS_NAME, newId, outside, readLink, split, Toolbar, useOwner } from '../../ui/entries'
import { Slot } from '../../games/Slot'

const Rally = lazy(() => import('../../games/RallyGame'))
const Terminal = lazy(() => import('../../games/Terminal'))
/** These skills can be tried on the spot. */
const isDevelopment = (p: Point) => /develop/i.test(p.name.en)
const isBadminton = (p: Point) => /badminton/i.test(p.name.en)

/** A list of points, each with a brief description. */
export function Points() {
  const { t } = useI18n()
  const owner = useOwner()
  const { items, put, remove } = useList('skills')
  const edit = useEditor()
  const [court, setCourt] = useState(false)
  const [terminal, setTerminal] = useState(false)
  const open = (p?: Point) =>
    edit({
      title: p?.name ?? { en: 'Add a point', ru: 'Добавить пункт' },
      values: { ...split(p?.name, 'name'), ...split(p?.text, 'text'), url: p?.url ?? '', visible: p?.visible ?? 'private' },
      fields: () => [
        ...both('name', { en: 'Name', ru: 'Название' }), ...both('text', { en: 'Brief description', ru: 'Короткое описание' }, 'area'),
        LINK, VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'name').en ? badLink(v) : NEEDS_NAME),
      onSave: (v) => put({ id: p?.id ?? newId(), name: readBoth(v, 'name'), text: readBoth(v, 'text'), url: readLink(v), visible: v.visible as Visibility }),
      remove: p && { label: DELETE, run: () => remove(p, p.name) },
    })
  return (
    <>
      <Empty show={!items.length} />
      {items.length > 0 && (
        <ul className="points">
          {items.map((p) => (
            <li key={p.id}>
              <i aria-hidden="true" />
              <div className={p.visible === 'private' || p.draft ? 'secret' : ''}>
                <h3 className="name">{p.url ? <a href={p.url} {...outside}>{t(p.name)}</a> : t(p.name)}</h3>
                {t(p.text) ? <p className="prose">{t(p.text)}</p> : owner && <p className="hint">{t({ en: 'No description yet.', ru: 'Описания пока нет.' })}</p>}
                {isBadminton(p) && (court
                  ? <Slot><Rally /></Slot>
                  : <button className="btn start" onClick={() => setCourt(true)}>{t({ en: 'Play a rally with me', ru: 'Сыграть со мной' })}</button>)}
                {isDevelopment(p) && (terminal
                  ? <Slot><Terminal close={() => setTerminal(false)} /></Slot>
                  : <button className="btn start" onClick={() => setTerminal(true)}>{t({ en: 'Open the terminal', ru: 'Открыть терминал' })}</button>)}
                <Controls item={p} name={t(p.name)} put={put} edit={() => open(p)} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a point +', ru: 'Добавить пункт +' })}</button></Toolbar>
    </>
  )
}
