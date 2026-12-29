import { lazy } from 'react'
import type { Story, Visibility } from '../../content/site'
import { useContent, useList } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { Text, Title } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, DELETE, Empty, LINK, NEEDS_NAME, newId, readLink, split, useOwner } from '../../ui/entries'
import { Adder, Gallery, YEARS } from '../photos/Photos'
import { flagOf, flagsIn } from '../../games/earth.ts'
import { arrange, neat } from './years'
import { Slot } from '../../games/Slot'

const Globe = lazy(() => import('../../games/GlobeGame'))

type StoryList = 'work' | 'education' | 'records' | 'volunteering' | 'other'
const STORIES: { list: StoryList; color: string; add: L; name: L }[] = [
  { list: 'work', color: 'var(--blue)', add: { en: 'Add a job', ru: 'Добавить работу' }, name: { en: 'What you did', ru: 'Кем или чем занимался' } },
  { list: 'education', color: 'var(--yellow)', add: { en: 'Add a place of study', ru: 'Добавить учёбу' }, name: { en: 'Subject', ru: 'Предмет' } },
  { list: 'records', color: 'var(--pink)', add: { en: 'Add a record', ru: 'Добавить рекорд' }, name: { en: 'Record', ru: 'Рекорд' } },
  { list: 'volunteering', color: 'var(--orange)', add: { en: 'Add volunteering', ru: 'Добавить волонтёрство' }, name: { en: 'What you did', ru: 'Что это было' } },
  { list: 'other', color: 'var(--purple)', add: { en: 'Add something else', ru: 'Добавить другое' }, name: { en: 'Name', ru: 'Название' } },
]
/** The globe with everything that has a country, then the photos. */
export function About() {
  const { t } = useI18n()
  const { photos } = useContent()
  const owner = useOwner()
  const edit = useEditor()
  const lists = {
    work: useList('work'), education: useList('education'), records: useList('records'), volunteering: useList('volunteering'), other: useList('other'),
  }

  const open = ({ list, add, name }: (typeof STORIES)[number], s?: Story) => {
    const { put, remove } = lists[list]
    edit({
      title: s?.title ?? add,
      values: {
        ...split(s?.title, 'title'), ...split(s?.value, 'value'), ...split(s?.place, 'place'), ...split(s?.text, 'text'),
        years: s?.years ?? '', url: s?.url ?? '', visible: s?.visible ?? 'private',
      },
      fields: () => [
        ...both('title', name), YEARS,
        ...(list === 'records' ? both('value', { en: 'Result', ru: 'Результат' }, 'text', { en: 'The big number, such as “1,204 people”.', ru: 'Главная цифра, например «1204 человека».' }) : []),
        ...both('place', { en: 'Where', ru: 'Где', he: 'איפה', fr: 'Où' }), ...both('text', { en: 'Details', ru: 'Подробности' }, 'area'), LINK, VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'title').en ? badLink(v) : NEEDS_NAME),
      onSave: (v) => put({
        id: s?.id ?? newId(), title: readBoth(v, 'title'), place: readBoth(v, 'place'), text: readBoth(v, 'text'), years: v.years.trim(),
        url: readLink(v), visible: v.visible as Visibility,
        ...(list === 'records' && { value: readBoth(v, 'value') }), ...(s?.group && { group: s.group }),
      }),
      remove: s && { label: DELETE, run: () => remove(s, s.title) },
    })
  }

  // A photo added on the globe is shown only there until it gets a year.
  const inOrder = photos.filter((p) => !p.country || p.date).map((photo) => ({ photo, years: photo.date }))
  const byYears = arrange(inOrder)
  const pictures = [...byYears.dated, ...byYears.undated].map((x) => x.photo)

  /** A translation without the flags borrows them from the English text. */
  const withFlags = (x: L) => (flagsIn(t(x)).length ? t(x) : [t(x), ...flagsIn(x.en).map(flagOf)].join(' '))
  const sorted = arrange(STORIES.flatMap(({ list }) => lists[list].items))
  const trips = [...sorted.dated, ...sorted.undated].map((s) => ({
    id: s.id, title: withFlags(s.title), place: withFlags(s.place), text: [s.value && t(s.value), t(s.text)].filter(Boolean).join('\n'), url: s.url,
    years: neat(s.years, t({ en: 'now', ru: 'сейчас', he: 'היום', fr: 'aujourd’hui' })),
  }))
  const flagged = (s: Story) => flagsIn(s.title.en + s.place.en + s.title.ru + s.place.ru).length > 0
  const map = owner || photos.some((p) => p.country) || trips.some((x) => flagsIn(x.title + x.place).length > 0)
  return (
    <>
      <Title id="about.title" fill="var(--pink)" />
      {map && (
        <section className="part" aria-labelledby="globe-h">
          <div>
            <h2 id="globe-h"><Text id="globe.title" /></h2>
            <p><Text id="globe.lead" area /></p>
          </div>
          <Slot wait={<Waiting />}><Globe trips={trips} photos={photos} /></Slot>
        </section>
      )}
      {owner && (
        <section className="box adding" aria-label={t({ en: 'What is on the globe', ru: 'Что есть на глобусе' })}>
          <p className="hint">{t({ en: 'A flag emoji in a title, a place or a photo caption puts that country on the globe. Visitors don’t see entries without a flag.', ru: 'Флажок-эмодзи в названии, месте или подписи к фото добавляет страну на глобус. Записи без флажка посетители не видят.' })}</p>
          <ul className="kinds">
            {STORIES.map((k) => (
              <li key={k.list}>
                <span className="tag" style={{ background: k.color }}><Text id={`${k.list}.title`} /></span>
                {lists[k.list].items.map((s) => (
                  <button key={s.id} className="link" onClick={() => open(k, s)}>
                    {t(s.title)}{s.visible === 'private' || s.draft ? t({ en: ' (only me)', ru: ' (только я)' }) : flagged(s) ? '' : t({ en: ' (no flag)', ru: ' (без флажка)' })}
                  </button>
                ))}
                <button className="btn" onClick={() => open(k)}>{t(k.add)} +</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(owner || pictures.length > 0) && (
        <section className="part" aria-labelledby="photos-h">
          <h2 id="photos-h"><Text id="photos.title" /></h2>
          {owner && <Adder />}
          <Gallery items={pictures} all={pictures} />
        </section>
      )}
      <Empty show={!map && !pictures.length} />
    </>
  )
}

function Waiting() {
  const { t } = useI18n()
  return <div className="globe-wait"><div className="waiting"><i /><i /><i /><p>{t({ en: 'Loading the globe', ru: 'Загружаю глобус', he: 'הגלובוס נטען', fr: 'Chargement du globe' })}</p></div></div>
}
