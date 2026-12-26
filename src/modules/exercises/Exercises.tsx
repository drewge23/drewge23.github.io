import { useState } from 'react'
import type { Exercise, ExerciseKind, Group, Visibility } from '../../content/site'
import { useContent, useList } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { useProgress } from '../../core/progress'
import { Text } from '../../ui/bits'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { Controls, DELETE, Empty, NEEDS_NAME, newId, split, Toolbar, useOwner } from '../../ui/entries'
import { garden, grow } from '../../games/garden.ts'
import { GROUPS, groupOf } from '../practice/groups'
import { PLAYERS } from './players'

const KINDS: { id: ExerciseKind; label: L; color: string }[] = [
  { id: 'steps', label: { en: 'My own steps', ru: 'Свои шаги' }, color: 'var(--mint)' },
  { id: 'timer', label: { en: 'Timer', ru: 'Таймер' }, color: 'var(--orange)' },
  { id: 'breath', label: { en: 'Breathing', ru: 'Дыхание' }, color: 'var(--blue)' },
  { id: 'senses', label: { en: 'Five senses', ru: 'Пять чувств' }, color: 'var(--yellow)' },
  { id: 'knight', label: { en: 'Knight puzzle', ru: 'Ход конём' }, color: 'var(--purple)' },
]

/** The exercises of one group. */
export function Exercises({ group }: { group: Group }) {
  const { t } = useI18n()
  const { award, say } = useProgress()
  const { meetings } = useContent()
  const { items: all, put, remove } = useList('exercises')
  const items = all.filter((e) => groupOf(e) === group)
  const edit = useEditor()
  const owner = useOwner()
  const [openId, setOpenId] = useState<string | null>(null)
  const item = items.find((e) => e.id === openId) ?? items[0]
  const Player = item && PLAYERS[item.kind]

  const done = (e: Exercise) => {
    if (e.kind === 'breath') {
      grow()
      if (meetings.length) say({ en: 'A new plant is growing in the Mindfulness tab', ru: 'Во вкладке «Осознанность» выросло новое растение' })
      award('garden', String(garden().length))
    }
    award('exercise', e.id)
  }

  const open = (e?: Exercise) =>
    edit({
      title: e?.name ?? { en: 'Add an exercise', ru: 'Добавить упражнение' },
      values: { ...split(e?.name, 'name'), ...split(e?.text, 'text'), kind: e?.kind ?? 'steps', minutes: String(e?.minutes ?? 0), group: e ? groupOf(e) : group, visible: e?.visible ?? 'private' },
      fields: (v) => [
        ...both('name', { en: 'Name', ru: 'Название' }),
        { key: 'kind', type: 'pick', label: { en: 'Kind', ru: 'Вид' }, options: KINDS },
        ...both('text', { en: 'Text', ru: 'Текст' }, 'area', v.kind === 'steps' ? { en: 'One step per line.', ru: 'Каждый шаг с новой строки.' } : undefined),
        ...(v.kind === 'steps' || v.kind === 'timer' ? [{ key: 'minutes', label: { en: 'Timer, minutes', ru: 'Таймер, минут' }, hint: { en: '0 = no timer.', ru: '0 = без таймера.' } }] : []),
        { key: 'group', type: 'pick', label: { en: 'Tag', ru: 'Раздел' }, options: GROUPS.filter((g) => g.id !== 'books') },
        VISIBILITY,
      ],
      check: (v) => {
        const m = Number(v.minutes.replace(',', '.'))
        if (!readBoth(v, 'name').en) return NEEDS_NAME
        if (!(m >= 0 && m <= 180) || (v.kind === 'timer' && m === 0)) return { en: 'Set the timer to between 1 and 180 minutes.', ru: 'Поставь таймер от 1 до 180 минут.' }
        if (v.kind === 'steps' && !readBoth(v, 'text').en) return { en: 'Write at least one step.', ru: 'Нужен хотя бы один шаг.' }
        return null
      },
      onSave: (v) => {
        put({ id: e?.id ?? newId(), kind: v.kind as ExerciseKind, name: readBoth(v, 'name'), text: readBoth(v, 'text'), minutes: Number(v.minutes.replace(',', '.')), group: v.group as Group, visible: v.visible as Visibility })
        // it may have just moved to another tag
        if (v.group !== group) location.hash = v.group
      },
      remove: e && { label: DELETE, run: () => remove(e, e.name) },
    })

  if (!items.length && !owner) return null
  return (
    <section className="part" aria-labelledby="exercises-h">
      <div>
        <h2 id="exercises-h"><Text id="exercises.title" /></h2>
        <p><Text id="exercises.lead" area /></p>
      </div>
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add an exercise +', ru: 'Добавить упражнение +' })}</button></Toolbar>
      <Empty show={!items.length} />
      {item && Player && (
        <div className={items.length > 1 ? 'split' : undefined}>
          {items.length > 1 && <ul className="picker" aria-label={t({ en: 'All exercises', ru: 'Все упражнения' })}>
            {items.map((e) => (
              <li key={e.id}>
                <button aria-pressed={e === item} style={{ '--tab': KINDS.find((k) => k.id === e.kind)!.color } as React.CSSProperties} onClick={() => setOpenId(e.id)}>
                  <i aria-hidden="true" />{t(e.name)}
                </button>
              </li>
            ))}
          </ul>}
          <article className={'box exercise' + (item.visible === 'private' || item.draft ? ' secret' : '')}>
            <h3 className="name">{t(item.name)}</h3>
            {item.kind !== 'steps' && t(item.text) && <p className="prose">{t(item.text)}</p>}
            <Player key={item.id + item.kind + item.minutes} item={item} done={() => done(item)} />
            <Controls item={item} name={t(item.name)} put={put} edit={() => open(item)} />
          </article>
        </div>
      )}
    </section>
  )
}
