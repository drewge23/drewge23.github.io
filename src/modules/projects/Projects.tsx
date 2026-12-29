import type { Project, ProjectStatus } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { Pencil } from '../../ui/bits'
import { useEditor } from '../../ui/Editor'
import { badLink, DELETE, LINK, NEEDS_NAME, newId, outside, readLink } from '../../ui/entries'

const STATUS: { id: ProjectStatus; label: L; color: string }[] = [
  { id: 'active', label: { en: 'In progress', ru: 'В работе' }, color: 'var(--mint)' },
  { id: 'idea', label: { en: 'Ideas', ru: 'Идеи' }, color: 'var(--yellow)' },
  { id: 'paused', label: { en: 'Paused', ru: 'На паузе', he: 'בהפסקה', fr: 'En pause' }, color: 'var(--orange)' },
  { id: 'done', label: { en: 'Done', ru: 'Готово' }, color: 'var(--purple)' },
]

export function Projects() {
  const { t } = useI18n()
  const { items, put, remove } = useList('projects')
  const edit = useEditor()
  const open = (p?: Project) =>
    edit({
      title: p ? { en: p.name, ru: p.name } : { en: 'Add a project', ru: 'Добавить проект' },
      values: { name: p?.name ?? '', text: p?.text ?? '', status: p?.status ?? 'idea', year: p?.year ?? '', url: p?.url ?? '', code: p?.code ?? '' },
      fields: () => [
        { key: 'name', label: { en: 'Name', ru: 'Название' } }, { key: 'text', type: 'area', label: { en: 'What it is', ru: 'Что это' } },
        { key: 'status', type: 'pick', label: { en: 'Status', ru: 'Статус' }, options: STATUS }, { key: 'year', label: { en: 'Year', ru: 'Год' } },
        LINK, { ...LINK, key: 'code', label: { en: 'Code', ru: 'Код', he: 'קוד', fr: 'Code' } },
      ],
      check: (v) => (v.name.trim() ? badLink(v) ?? badLink(v, 'code') : NEEDS_NAME),
      onSave: (v) => put({ id: p?.id ?? newId(), name: v.name.trim(), text: v.text.trim(), status: v.status as ProjectStatus, year: v.year.trim(), url: readLink(v), code: readLink(v, 'code') }),
      remove: p && { label: DELETE, run: () => remove(p, { en: p.name, ru: p.name }) },
    })
  return (
    <>
      <h1 className="title">{t({ en: 'My', ru: 'Мои' })} <span className="boxed" style={{ background: 'var(--blue)' }}>{t({ en: 'projects', ru: 'проекты' })}</span></h1>
      <div className="toolbar"><button className="btn save" onClick={() => open()}>{t({ en: 'Add a project +', ru: 'Добавить проект +' })}</button></div>
      {!items.length && <p className="note">{t({ en: 'No projects yet.', ru: 'Проектов пока нет.' })}</p>}
      {STATUS.map((s) => {
        const list = items.filter((p) => p.status === s.id)
        return list.length > 0 && (
          <section key={s.id} className="project-group">
            <h2><span style={{ background: s.color }}>{t(s.label)}</span> {list.length}</h2>
            <ul>
              {list.map((p) => (
                <li key={p.id} className="box">
                  <h3>{p.name}<Pencil label={p.name} onClick={() => open(p)} /></h3>
                  {p.text && <p>{p.text}</p>}
                  <p className="links">
                    {p.year && <span>{p.year}</span>}
                    {p.url && <a href={p.url} {...outside}>{t({ en: 'open', ru: 'открыть' })}</a>}
                    {p.code && <a href={p.code} {...outside}>{t({ en: 'code', ru: 'код' })}</a>}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
