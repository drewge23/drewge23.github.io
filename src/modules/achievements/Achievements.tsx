import { forVisitor, useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useProgress } from '../../core/progress'
import { Link } from '../../core/router'
import { Text, Title } from '../../ui/bits'
import { outside, useOwner } from '../../ui/entries'
import { ACHIEVEMENTS, channels, type Achievement } from './data'

const COLORS = ['var(--yellow)', 'var(--mint)', 'var(--pink)', 'var(--purple)', 'var(--orange)', 'var(--blue)']

export function Achievements() {
  const { t } = useI18n()
  const owner = useOwner()
  const { shown } = useContent()
  const { count, reset } = useProgress()
  const visitor = forVisitor(shown)
  const list = ACHIEVEMENTS.filter((a) => owner || a.open(visitor))
  const won = list.filter((a) => count(a.counts) >= a.steps).length

  return (
    <>
      <div className="page-head">
        <Title id="achievements.title" fill="var(--yellow)" />
        <p className="lead"><Text id="achievements.lead" area /></p>
        <p className="mono">{t({ en: `${won} of ${list.length} collected`, ru: `Собрано: ${won} из ${list.length}` })}</p>
      </div>
      <ul className="medals">
        {list.map((a, i) => <Medal key={a.id} a={a} color={COLORS[i % COLORS.length]} hidden={!a.open(visitor)} />)}
      </ul>
      {won > 0 && <button className="link start" onClick={reset}>{t({ en: 'clear my achievements', ru: 'сбросить мои достижения' })}</button>}
    </>
  )
}

function Medal({ a, color, hidden }: { a: Achievement; color: string; hidden: boolean }) {
  const { t } = useI18n()
  const { count, award } = useProgress()
  const n = Math.min(a.steps, count(a.counts))
  const done = n === a.steps
  return (
    <li className={done ? 'won' : ''}>
      <svg viewBox="0 0 90 120" role="img" aria-label={done ? t({ en: 'Collected', ru: 'Получено' }) : t({ en: 'Not yet', ru: 'Ещё нет' })}>
        <path d="M24 4h18l14 46H38zM66 4H48L34 50h18z" fill="#fff" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="45" cy="78" r="35" fill={done ? color : 'var(--paper)'} stroke="#111" strokeWidth="3" strokeDasharray={done ? undefined : '7 6'} />
        {done ? <path d="M30 79l11 11 20-24" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /> : a.steps > 1 && <text x="45" y="86" textAnchor="middle">{n}/{a.steps}</text>}
      </svg>
      <div>
        <h2><Text id={a.name} /></h2>
        <p><Text id={a.how} /></p>
        {hidden && <p className="note">{t({ en: 'Visitors don’t see this one yet: there is nothing published to earn it with.', ru: 'Гости пока не видят это достижение: получить его ещё не за что.' })}</p>}
        {!done && (
          <div className="toolbar">
            <Way id={a.id} />
            {a.self && <button className="btn save" onClick={() => award(a.counts, '1', true)}>{t({ en: 'I did it', ru: 'Есть!' })}</button>}
          </div>
        )}
      </div>
    </li>
  )
}

/** Where to go to earn it. */
function Way({ id }: { id: Achievement['id'] }) {
  const { t } = useI18n()
  const { shown } = useContent()
  if (id === 'session') return shown.booking ? <a className="btn" href={shown.booking} {...outside}>{t({ en: 'Book', ru: 'Записаться' })}</a> : null
  if (id === 'subscribe') return channels(shown).map((c) => <a key={c.id} className="btn" href={c.url!} {...outside}>{c.label}</a>)
  if (id === 'group') return shown.meetings.length ? <Link className="btn" to="/mindfulness">{t({ en: 'About the group', ru: 'О группе' })}</Link> : null
  if (id === 'first' || id === 'three') return shown.exercises.length ? <Link className="btn" to="/exercises">{t({ en: 'To the exercises', ru: 'К упражнениям' })}</Link> : null
  if (id === 'book') return shown.books.length ? <Link className="btn" to="/exercises">{t({ en: 'To the shelf', ru: 'К полке' })}</Link> : null
  return null
}
