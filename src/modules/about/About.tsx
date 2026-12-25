import { lazy, useState, type ReactNode } from 'react'
import type { Photo, Story, TextId, Visibility } from '../../content/site'
import { useContent, useList } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { Text, Title } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY, type Field } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, NEEDS_NAME, newId, outside, readLink, split, useOwner } from '../../ui/entries'
import { iconSvg } from '../../ui/icons'
import { Adder, Gallery, YEARS } from '../photos/Photos'
import { flagOf, flagsIn } from '../../games/earth.ts'
import { arrange, neat } from './years'
import { Slot } from '../../games/Slot'

const Run = lazy(() => import('../../games/RunGame'))
const Globe = lazy(() => import('../../games/GlobeGame'))

type StoryList = 'work' | 'education' | 'records' | 'volunteering' | 'other'
type Kind = StoryList | 'photos'
const COLOR: Record<Kind, string> = {
  work: 'var(--blue)', education: 'var(--yellow)', records: 'var(--pink)', volunteering: 'var(--orange)', other: 'var(--purple)', photos: 'var(--mint)',
}
/** The same colours for the canvas, which doesn't know CSS variables. */
const GAME_COLOR: Record<StoryList, string> = { work: '#4D6BFE', education: '#FFD23F', records: '#FF5FA2', volunteering: '#FF7A45', other: '#B38CFF' }
const STORIES: { list: StoryList; add: L; name: L }[] = [
  { list: 'work', add: { en: 'Add a job', ru: 'Добавить работу' }, name: { en: 'What you did', ru: 'Кем или чем занимался' } },
  { list: 'education', add: { en: 'Add a place of study', ru: 'Добавить учёбу' }, name: { en: 'Subject', ru: 'Предмет' } },
  { list: 'records', add: { en: 'Add a record', ru: 'Добавить рекорд' }, name: { en: 'Record', ru: 'Рекорд' } },
  { list: 'volunteering', add: { en: 'Add volunteering', ru: 'Добавить волонтёрство' }, name: { en: 'What you did', ru: 'Что это было' } },
  { list: 'other', add: { en: 'Add something else', ru: 'Добавить другое' }, name: { en: 'Name', ru: 'Название' } },
]
const GROUPS: Field['options'] = [
  { id: 'people', color: 'var(--yellow)', label: { en: 'With people', ru: 'С людьми' } },
  { id: 'animals', color: 'var(--orange)', label: { en: 'With animals', ru: 'С животными' } },
]

type Row = { key: string; kind: Kind; years: string; secret: boolean; body: ReactNode }

/** Everything about Andrei on one timeline, newest first. Things without a year are listed under it. */
export function About() {
  const { t } = useI18n()
  const { text, photos } = useContent()
  const owner = useOwner()
  const [globe, setGlobe] = useState(false)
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
        years: s?.years ?? '', url: s?.url ?? '', group: s?.group ?? 'people', visible: s?.visible ?? 'private',
      },
      fields: () => [
        ...(list === 'volunteering' ? [{ key: 'group', type: 'pick', label: { en: 'Kind', ru: 'Вид' }, options: GROUPS } satisfies Field] : []),
        ...both('title', name), YEARS,
        ...(list === 'records' ? both('value', { en: 'Result', ru: 'Результат' }, 'text', { en: 'The big number, such as “1,204 people”.', ru: 'Главная цифра, например «1204 человека».' }) : []),
        ...both('place', { en: 'Where', ru: 'Где' }), ...both('text', { en: 'Details', ru: 'Подробности' }, 'area'), LINK, VISIBILITY,
      ],
      check: (v) => (readBoth(v, 'title').en ? badLink(v) : NEEDS_NAME),
      onSave: (v) => put({
        id: s?.id ?? newId(), title: readBoth(v, 'title'), place: readBoth(v, 'place'), text: readBoth(v, 'text'), years: v.years.trim(),
        url: readLink(v), visible: v.visible as Visibility,
        ...(list === 'records' && { value: readBoth(v, 'value') }), ...(list === 'volunteering' && { group: v.group as Story['group'] }),
      }),
      remove: s && { label: DELETE, run: () => remove(s, s.title) },
    })
  }

  const stories = STORIES.flatMap((kind) =>
    lists[kind.list].items.map((s): Row => ({
      key: s.id, kind: kind.list, years: s.years, secret: s.visible === 'private' || !!s.draft,
      body: (
        <>
          {s.value && t(s.value) && <p className="value">{t(s.value)}</p>}
          <h3 className="name">{s.url ? <a href={s.url} {...outside}>{t(s.title)}</a> : t(s.title)}</h3>
          {s.group && <p className="with"><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconSvg(s.group === 'animals' ? 'paw' : 'star', COLOR.volunteering, 22) }} />{text(`volunteering.${s.group}`)}</p>}
          {t(s.place) && <p>{t(s.place)}</p>}
          {t(s.text) && <p className="prose">{t(s.text)}</p>}
          <Controls item={s} name={t(s.title)} put={lists[kind.list].put} edit={() => open(kind, s)} />
        </>
      ),
    })),
  )

  // Photos with the same years share one place on the timeline.
  const byYears = arrange(photos.map((photo) => ({ photo, years: photo.date })))
  const inOrder = [...byYears.dated, ...byYears.undated].map((x) => x.photo)
  const groups = new Map<string, Photo[]>()
  for (const p of inOrder) {
    const years = neat(p.date, '')
    groups.set(years, [...(groups.get(years) ?? []), p])
  }
  const pictures = [...groups].map(([years, items]): Row => ({ key: 'photos ' + years, kind: 'photos', years, secret: false, body: <Gallery items={items} all={inOrder} /> }))

  /** A translation without the flags borrows them from the English text. */
  const withFlags = (x: L) => (flagsIn(t(x)).length ? t(x) : [t(x), ...flagsIn(x.en).map(flagOf)].join(' '))
  const { dated, undated } = arrange([...stories, ...pictures])
  const neatNow = (years: string) => neat(years, t({ en: 'now', ru: 'сейчас', he: 'היום' }))
  const all = STORIES.flatMap(({ list }) => lists[list].items.map((s) => ({ ...s, list })))
  const cards = arrange(all).dated.reverse().map((s) => ({
    title: t(s.title), years: neatNow(s.years), color: GAME_COLOR[s.list], scene: s.list, kind: text(titleOf(s.list)), place: t(s.place), text: t(s.text),
  }))
  const sorted = arrange(all)
  const trips = [...sorted.dated, ...sorted.undated].map((s) => ({ id: s.id, title: withFlags(s.title), place: withFlags(s.place), years: neatNow(s.years) }))
  const row = (r: Row) => (
    <li key={r.key}>
      {r.years && <b>{neatNow(r.years)}</b>}
      <i aria-hidden="true" style={{ background: COLOR[r.kind] }} />
      <div className={r.secret ? 'secret' : ''}>
        <span className="tag" style={{ background: COLOR[r.kind] }}>{text(titleOf(r.kind))}</span>
        {r.body}
      </div>
    </li>
  )
  return (
    <>
      <Title id="about.title" fill="var(--pink)" />
      {owner && (
        <section className="box adding" aria-label={t({ en: 'Add to the timeline', ru: 'Добавить на ленту' })}>
          <ul className="kinds">
            {STORIES.map((k) => (
              <li key={k.list}>
                <span className="tag" style={{ background: COLOR[k.list] }}><Text id={titleOf(k.list)} /></span>
                <button className="btn" onClick={() => open(k)}>{t(k.add)} +</button>
              </li>
            ))}
            <li className="wide">
              <span className="tag" style={{ background: COLOR.photos }}><Text id="photos.title" /></span>
              <Adder />
            </li>
          </ul>
        </section>
      )}
      <Empty show={!dated.length && !undated.length} />
      {cards.length > 1 && (
        <section className="part" aria-labelledby="run-h">
          <div>
            <h2 id="run-h"><Text id="run.title" /></h2>
            <p><Text id="run.lead" area /></p>
          </div>
          <Slot><Run cards={cards} /></Slot>
        </section>
      )}
      {dated.length > 0 && <div className="box"><ol className="path">{dated.map(row)}</ol></div>}
      {undated.length > 0 && (
        <section className="part" aria-labelledby="undated-h">
          <h2 id="undated-h"><Text id="about.undated" /></h2>
          <div className="box"><ul className="path loose">{undated.map(row)}</ul></div>
        </section>
      )}
      {trips.some((x) => flagsIn(x.title + x.place).length) && (
        <section className="part" aria-labelledby="globe-h">
          <div>
            <h2 id="globe-h"><Text id="globe.title" /></h2>
            <p><Text id="globe.lead" area /></p>
            {owner && <p className="hint">{t({ en: 'A flag emoji in a title, a place or a photo caption puts that country on the globe.', ru: 'Флажок-эмодзи в названии, месте или подписи к фото добавляет страну на глобус.' })}</p>}
          </div>
          {globe
            ? <Slot><Globe trips={trips} photos={photos} /></Slot>
            : <button className="btn save start" onClick={() => setGlobe(true)}>{t({ en: 'Open the globe', ru: 'Открыть глобус' })}</button>}
        </section>
      )}
    </>
  )
}

const titleOf = (kind: Kind) => `${kind}.title` satisfies TextId
