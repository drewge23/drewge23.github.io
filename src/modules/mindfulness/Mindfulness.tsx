import { lazy } from 'react'
import type { Meeting, Visibility } from '../../content/site'
import { useContent, useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Link } from '../../core/router'
import { Slot } from '../../games/Slot'
import { groupOf } from '../practice/groups'
import { Text, Title } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, NEEDS_NAME, newId, outside, readLink, split, Toolbar } from '../../ui/entries'

const Garden = lazy(() => import('../../games/GardenGame'))

export function Mindfulness() {
  const { t } = useI18n()
  const breathing = useContent().exercises.find((e) => e.kind === 'breath')
  const { items, put, remove } = useList('meetings')
  const edit = useEditor()

  const open = (m?: Meeting) =>
    edit({
      title: m?.name ?? { en: 'Add a group', ru: 'Добавить группу' },
      values: { ...split(m?.name, 'name'), ...split(m?.text, 'text'), ...split(m?.when, 'when'), ...split(m?.place, 'place'), url: m?.url ?? '', visible: m?.visible ?? 'private' },
      fields: () => [
        ...both('name', { en: 'Name', ru: 'Название' }), ...both('text', { en: 'About', ru: 'О группе' }, 'area'),
        ...both('when', { en: 'When', ru: 'Когда' }), ...both('place', { en: 'Where', ru: 'Где' }),
        { ...LINK, label: { en: 'Link to join', ru: 'Ссылка для записи' } }, VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'name').en ? badLink(v) : NEEDS_NAME),
      onSave: (v) => put({ id: m?.id ?? newId(), name: readBoth(v, 'name'), text: readBoth(v, 'text'), when: readBoth(v, 'when'), place: readBoth(v, 'place'), url: readLink(v), visible: v.visible as Visibility }),
      remove: m && { label: DELETE, run: () => remove(m, m.name) },
    })

  return (
    <>
      <Title id="mindfulness.title" fill="var(--pink)" />
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a group +', ru: 'Добавить группу +' })}</button></Toolbar>
      <Empty show={!items.length} />
      {items.map((m) => (
        <article key={m.id} className={'box meeting' + (m.visible === 'private' || m.draft ? ' secret' : '')}>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            {[92, 70, 48, 26].map((r, i) => <circle key={r} cx="100" cy="100" r={r} fill={['var(--blue)', 'var(--purple)', 'var(--pink)', 'var(--yellow)'][i]} stroke="#111" strokeWidth="2.5" />)}
          </svg>
          <div>
            <h2>{t(m.name)}</h2>
            <p className="prose">{t(m.text)}</p>
            {(t(m.when) || t(m.place)) && (
              <dl>
                {t(m.when) && <><dt>{t({ en: 'When', ru: 'Когда' })}</dt><dd>{t(m.when)}</dd></>}
                {t(m.place) && <><dt>{t({ en: 'Where', ru: 'Где' })}</dt><dd>{t(m.place)}</dd></>}
              </dl>
            )}
            <div className="toolbar">
              {m.url && <a className="btn save" href={m.url} {...outside}>{t({ en: 'Join', ru: 'Присоединиться' })}</a>}
              {breathing && <Link className="btn" to={'/exercises#' + groupOf(breathing)}>{t({ en: 'Try a breathing exercise', ru: 'Попробовать дыхание' })}</Link>}
            </div>
            <Controls item={m} name={t(m.name)} put={put} edit={() => open(m)} />
          </div>
        </article>
      ))}
      <section className="part" aria-labelledby="garden-h">
        <div>
          <h2 id="garden-h"><Text id="garden.title" /></h2>
          <p><Text id="garden.lead" area /></p>
        </div>
        <Slot><Garden /></Slot>
      </section>
    </>
  )
}
