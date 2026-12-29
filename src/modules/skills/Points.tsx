import { lazy, useState } from 'react'
import type { Point, Visibility } from '../../content/site'
import { useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Link } from '../../core/router'
import { both, readBoth, useEditor, VISIBILITY } from '../../ui/Editor'
import { badLink, Controls, DELETE, Empty, LINK, Mover, NEEDS_NAME, newId, outside, readLink, split, Toolbar, useOwner } from '../../ui/entries'
import { Slot } from '../../games/Slot'
import { isSkill } from './play'

const Rally = lazy(() => import('../../games/RallyGame'))
const Terminal = lazy(() => import('../../games/Terminal'))
/** These skills can be tried on the spot. */
const isDevelopment = (p: Point) => isSkill(p, 'development')
const isBadminton = (p: Point) => isSkill(p, 'badminton')
/** And these have games of their own on the exercises tab. */
const topicOf = (p: Point) => (isSkill(p, 'chess') ? 'chess' : isSkill(p, 'math') ? 'math' : isSkill(p, 'languages') ? 'languages' : isSkill(p, 'development') ? 'code' : null)
const TOPICS = {
  chess: { en: 'Chess puzzles and games', ru: 'Шахматные задачи и игры', he: 'חידות ומשחקי שחמט', fr: 'Problèmes et jeux d’échecs' },
  math: { en: 'Algebra problems', ru: 'Задачи по алгебре', he: 'תרגילים באלגברה', fr: 'Problèmes d’algèbre' },
  languages: { en: 'Language exercises', ru: 'Упражнения по языкам', he: 'תרגילי שפה', fr: 'Exercices de langues' },
  code: { en: 'Code exercises', ru: 'Упражнения с кодом', he: 'תרגילי קוד', fr: 'Exercices de code' },
}

/** A line break after a finished sentence becomes a space, so the lines fill the whole width. An empty line still starts a paragraph. */
const flow = (s: string) => s.replace(/([.!?…,;:)])[ \t]*\n(?!\s*\n)[ \t]*/g, '$1 ')

/** What the text is really written in (it may stand in for a missing translation), so that words are split by the right rules. */
const spoken = (s: string) => (/[а-я]/i.test(s) ? 'ru' : /[א-ת]/.test(s) ? 'he' : 'en')

/** One line per point; pressing it opens the description, one at a time. */
export function Points() {
  const { t, lang } = useI18n()
  const owner = useOwner()
  const { items, put, move, remove } = useList('skills')
  const edit = useEditor()
  const [shownId, setShownId] = useState<string | null>(null)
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
          {items.map((p, i) => {
            const play = isBadminton(p) || isDevelopment(p) || !!topicOf(p), full = owner || play || !!t(p.text), on = full && p.id === shownId
            return (
              <li key={p.id} className={(owner ? 'movable ' : '') + (on ? 'on' : '') + (p.visible === 'private' || p.draft ? ' secret' : '')}>
                <h3 className="name">
                  {full ? (
                    <button aria-expanded={on} onClick={() => { setShownId(on ? null : p.id); setCourt(false); setTerminal(false) }}><i aria-hidden="true" />{t(p.name)}<span className="sign" aria-hidden="true" /></button>
                  ) : <span className="plain"><i aria-hidden="true" />{p.url ? <a href={p.url} {...outside}>{t(p.name)}</a> : t(p.name)}</span>}
                </h3>
                <Mover name={t(p.name)} at={i} of={items.length} move={(step) => move(p, step)} />
                {on && (
                  <div className="inside">
                    {t(p.text) ? <p className="prose" lang={lang === 'fr' && p.text.fr ? 'fr' : spoken(t(p.text))}>{flow(t(p.text))}</p> : owner && <p className="hint">{t({ en: 'No description yet.', ru: 'Описания пока нет.' })}</p>}
                    {p.url && <a className="more" href={p.url} {...outside}>{t({ en: 'More about it', ru: 'Подробнее', he: 'עוד על זה', fr: 'En savoir plus' })}</a>}
                    {isBadminton(p) && (court
                      ? <Slot><Rally /></Slot>
                      : <button className="btn" onClick={() => setCourt(true)}>{t({ en: 'Play a rally with me', ru: 'Сыграть со мной', he: 'לשחק איתי', fr: 'Faire un échange avec moi' })}</button>)}
                    {isDevelopment(p) && (terminal
                      ? <Slot><Terminal close={() => setTerminal(false)} /></Slot>
                      : <button className="btn" onClick={() => setTerminal(true)}>{t({ en: 'Open the terminal', ru: 'Открыть терминал', he: 'לפתוח את הטרמינל', fr: 'Ouvrir le terminal' })}</button>)}
                    {topicOf(p) && <Link className="btn" to={'/exercises#' + topicOf(p)}>{t(TOPICS[topicOf(p)!])}</Link>}
                    <Controls item={p} name={t(p.name)} put={put} edit={() => open(p)} />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <Toolbar><button className="btn save" onClick={() => open()}>{t({ en: 'Add a point +', ru: 'Добавить пункт +' })}</button></Toolbar>
    </>
  )
}
