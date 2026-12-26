import { forVisitor, useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useProgress } from '../../core/progress'
import { Link } from '../../core/router'
import { Text, Title } from '../../ui/bits'
import { toBooking } from '../../ui/BookLink'
import { outside, useOwner } from '../../ui/entries'
import { ACHIEVEMENTS, channels, type Achievement } from './data'

export function Achievements() {
  const { t } = useI18n()
  const owner = useOwner()
  const { shown, text } = useContent()
  const { count, reset, won: any } = useProgress()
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
      {(owner || visitor.booking) && (
        <div className={'box offer' + (any ? ' got' : '')}>
          <p><Text id={any ? 'discount.won' : 'discount.offer'} area /></p>
          {visitor.booking && <a className="btn" href="/#booking" onClick={toBooking}>{text('booking.title').replace(/[[\]]/g, '')}</a>}
        </div>
      )}
      <ul className="medals">
        {list.map((a) => <Medal key={a.id} a={a} hidden={!a.open(visitor)} />)}
      </ul>
      {won > 0 && <button className="link start" onClick={reset}>{t({ en: 'clear my achievements', ru: 'сбросить мои достижения' })}</button>}
    </>
  )
}

function Medal({ a, hidden }: { a: Achievement; hidden: boolean }) {
  const { t } = useI18n()
  const { count, award } = useProgress()
  const n = Math.min(a.steps, count(a.counts))
  const done = n === a.steps
  return (
    <li className={done ? 'won' : ''}>
      <div className="cup">
        <span role="img" aria-label={done ? t({ en: 'Collected', ru: 'Получено' }) : t({ en: 'Not yet', ru: 'Ещё нет' })}>🏆</span>
        {!done && a.steps > 1 && <span className="mono">{n}/{a.steps}</span>}
      </div>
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

const GAMES: Partial<Record<Achievement['id'], string>> = { rally: '/', globe: '/about', defense: '/exercises#chess', poem: '/poems', mate: '/exercises#chess', math: '/exercises#math', garden: '/mindfulness', coffee: '/' }

/** Where to go to earn it. */
function Way({ id }: { id: Achievement['id'] }) {
  const { t } = useI18n()
  const { shown } = useContent()
  if (id === 'session') return shown.booking ? <a className="btn" href={shown.booking} {...outside}>{t({ en: 'Book', ru: 'Записаться' })}</a> : null
  if (id === 'subscribe') return channels(shown).map((c) => <a key={c.id} className="btn" href={c.url!} {...outside}>{c.label}</a>)
  if (id === 'group') return shown.meetings.length ? <Link className="btn" to="/mindfulness">{t({ en: 'About the group', ru: 'О группе' })}</Link> : null
  if (id === 'first' || id === 'three') return shown.exercises.length ? <Link className="btn" to="/exercises">{t({ en: 'To the exercises', ru: 'К упражнениям' })}</Link> : null
  if (id === 'book') return shown.books.length ? <Link className="btn" to="/exercises#books">{t({ en: 'To the books', ru: 'К книгам' })}</Link> : null
  const place = GAMES[id]
  return place ? <Link className="btn" to={place}>{t({ en: 'Play', ru: 'Играть' })}</Link> : null
}
