import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useSession } from '../../core/session'
import { useXp } from '../../core/xp'
import { EditText, Meter, Pencil, Text, Title } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { AREAS, levelsFor, type Area, type Skill } from './data'

export function Skills() {
  const { t } = useI18n()
  const { role } = useSession()
  const { say } = useXp()
  const { raw, text, skills, update } = useContent()
  const edit = useEditor()
  const owner = role === 'owner'

  const put = (s: Skill) =>
    update(({ skills: all }) => ({ skills: all.some((x) => x.id === s.id) ? all.map((x) => (x.id === s.id ? s : x)) : [...all, s] }))
  const remove = (s: Skill) => {
    let before: Skill[] = []
    update(({ skills: all }) => { before = all; return { skills: all.filter((x) => x.id !== s.id) } })
    say({ en: `Deleted “${s.name.en}”`, ru: `Удалено: «${s.name.ru}»` }, () => update(() => ({ skills: before })))
  }

  const open = (kind: Skill['kind'], s?: Skill) =>
    edit({
      title: s ? s.name : kind === 'language' ? { en: 'Add a language', ru: 'Добавить язык' } : { en: 'Add a skill', ru: 'Добавить навык' },
      values: {
        'name.en': s?.name.en ?? '', 'name.ru': s?.name.ru ?? '',
        level: String(s?.level ?? 1), area: s?.area ?? 'mind', visible: s?.visible ?? 'private',
      },
      fields: () => [
        ...both('name', { en: 'Name', ru: 'Название' }),
        { key: 'level', type: 'pick', label: { en: 'Level', ru: 'Уровень' }, options: levelsFor(kind).map((label, i) => ({ id: String(i + 1), label })) },
        ...(kind === 'skill'
          ? [{ key: 'area', type: 'pick' as const, label: { en: 'Area', ru: 'Раздел' }, options: AREAS.map((a) => ({ id: a.id, label: raw(`area.${a.id}`), color: a.color })) }]
          : []),
        VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'name').en ? null : { en: 'Give it a name in at least one language.', ru: 'Нужно название хотя бы на одном языке.' }),
      onSave: (v) =>
        put({
          id: s?.id ?? crypto.randomUUID(), kind, name: readBoth(v, 'name'), level: Number(v.level),
          area: v.area as Area, visible: v.visible as Skill['visible'],
        }),
      remove: s && { label: { en: 'delete', ru: 'удалить' }, run: () => remove(s) },
    })

  const languages = skills.filter((s) => s.kind === 'language')
  const areas = AREAS.map((a) => ({ ...a, items: skills.filter((s) => s.kind === 'skill' && s.area === a.id) })).filter((a) => a.items.length)

  /** Touching a skill makes its level yours, so the "made up" mark goes. */
  const controls = (s: Skill) => {
    const isPublic = s.visible === 'public'
    return owner && (
      <div className="owner-row">
        <button
          className={'chip ' + (isPublic ? 'on' : '')}
          role="switch"
          aria-checked={isPublic}
          aria-label={`${t(s.name)}: ${t({ en: 'visible to everyone', ru: 'видно всем' })}`}
          onClick={() => put({ ...s, visible: isPublic ? 'private' : 'public' })}
        >
          {isPublic ? t({ en: 'Everyone', ru: 'Все' }) : t({ en: 'Only me', ru: 'Только я' })}
        </button>
        {s.sample && <small>{t({ en: 'hidden until you set the level', ru: 'скрыто, пока не выберешь уровень' })}</small>}
        <Pencil label={t(s.name)} onClick={() => open(s.kind, s)} />
      </div>
    )
  }
  const setLevel = (s: Skill) => (owner ? (level: number) => put({ ...s, level, sample: undefined }) : undefined)

  return (
    <>
      <header className="page-head">
        <Title id={owner ? 'skills.title.me' : 'skills.title.visitor'} fill="var(--mint)" />
        {owner && (
          <p className="aside">
            {t({ en: 'Visitors see:', ru: 'Гости видят:' })} “{text('skills.title.visitor').replace(/[[\]]/g, '')}”<EditText id="skills.title.visitor" />
          </p>
        )}
      </header>

      {(languages.length > 0 || owner) && (
        <section className="box languages" aria-labelledby="languages-h">
          <div className="row">
            <h2 id="languages-h"><Text id="skills.languages" /></h2>
            {owner && <button className="btn" onClick={() => open('language')}>{t({ en: 'Add a language +', ru: 'Добавить язык +' })}</button>}
          </div>
          <ul>
            {languages.map((s) => (
              <li key={s.id} className={s.visible === 'private' ? 'secret' : ''}>
                <strong className="code">{t(levelsFor('language')[s.level - 1])}</strong>
                <h3>{t(s.name)}</h3>
                <Meter skill={s} color="var(--yellow)" onSet={setLevel(s)} />
                {controls(s)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {owner && <button className="btn save start" onClick={() => open('skill')}>{t({ en: 'Add a skill +', ru: 'Добавить навык +' })}</button>}

      <div className="areas">
        {!areas.length && <p>{t({ en: 'No skills here yet.', ru: 'Навыков пока нет.' })}</p>}
        {areas.map(({ id, color, items }) => (
          <section key={id} className="box area">
            <h2 style={{ background: color }}><Text id={`area.${id}`} /></h2>
            <ul>
              {items.map((s) => (
                <li key={s.id} className={s.visible === 'private' ? 'secret' : ''}>
                  <div className="row">
                    <h3>{t(s.name)}</h3>
                    <span className="mono">{t(levelsFor('skill')[s.level - 1])}</span>
                  </div>
                  <Meter skill={s} color={color} onSet={setLevel(s)} />
                  {controls(s)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
