import { lazy, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Group, TextId } from '../../content/site'
import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useHash } from '../../core/router'
import { Text, Title } from '../../ui/bits'
import { useOwner } from '../../ui/entries'
import { Slot } from '../../games/Slot'
import { Books } from '../books/Books'
import { Cupboard } from '../books/Cupboard'
import { Exercises } from '../exercises/Exercises'
import { GROUPS, groupOf } from './groups'

const Mate = lazy(() => import('../../games/MateGame'))
const Defense = lazy(() => import('../../games/DefenseGame'))
const Algebra = lazy(() => import('../../games/AlgebraGame'))

const Gaps = lazy(() => import('../../games/LanguageGames').then((m) => ({ default: m.Gaps })))
const Friends = lazy(() => import('../../games/LanguageGames').then((m) => ({ default: m.Friends })))
const Output = lazy(() => import('../../games/OutputGame'))
const Functions = lazy(() => import('../../games/FunctionsGame'))

type Game = 'mate' | 'defense' | 'algebra' | 'gaps' | 'friends' | 'output' | 'functions'
const GAMES: Partial<Record<Group, Game[]>> = { chess: ['defense', 'mate'], math: ['algebra'], languages: ['gaps', 'friends'], code: ['output', 'functions'] }
const PLAY: Record<Game, ReactNode> = { mate: <Mate />, defense: <Defense />, algebra: <Algebra />, gaps: <Gaps />, friends: <Friends />, output: <Output />, functions: <Functions /> }

/** Choose a tag, see what is under it. One group at a time. */
export function Practice() {
  const { t } = useI18n()
  const { exercises, books, text } = useContent()
  const owner = useOwner()
  const hash = useHash()
  const [last, setLast] = useState<Group | null>(null)

  const inside = (id: Group) => [
    ...(GAMES[id] ?? []).map((g) => text(`${g}.title` as TextId)),
    ...exercises.filter((e) => groupOf(e) === id).map((e) => t(e.name)),
    ...(id === 'books' && books.length ? [t({ en: `${books.length} on the pile`, ru: `В стопке: ${books.length}`, he: `${books.length} בערימה`, fr: `${books.length} dans la pile` })] : []),
  ]
  const groups = GROUPS.filter((g) => owner || inside(g.id).length)
  const asked = groups.find((g) => g.id === hash)?.id ?? null
  // "skip to content" also changes the address; the group stays open then
  const chosen = asked ?? (hash ? last : null)
  if (chosen !== last) setLast(chosen)

  const group = useRef<HTMLDivElement>(null)
  /** On a phone the cards fill the screen, so what was chosen would open out of sight. */
  const reveal = () => { if (matchMedia('(max-width: 560px)').matches) group.current?.scrollIntoView() }
  useEffect(reveal, [chosen])

  return (
    <>
      <Title id="practice.title" fill="var(--orange)" />
      <div role="navigation" className="topics" aria-label={t({ en: 'What to choose from', ru: 'Из чего выбрать', he: 'ממה לבחור', fr: 'Le choix' })}>
        {groups.map((g) => {
          const full = g.id === 'books' && books.length > 0
          return (
            <a key={g.id} href={'#' + g.id} className={full ? 'cupboard' : undefined} aria-current={g.id === chosen ? 'true' : undefined}
              style={{ '--tab': g.color } as CSSProperties} onClick={() => g.id === chosen && reveal()}>
              <b>{t(g.label)} {full && <small>{books.length}</small>}</b>
              {full ? <Cupboard books={books.length} /> : <span>{inside(g.id).slice(0, 4).join(', ') || t({ en: 'Empty so far', ru: 'Пока пусто', he: 'בינתיים ריק', fr: 'Vide pour l’instant' })}</span>}
            </a>
          )
        })}
      </div>
      {chosen && (
        <div className="group" key={chosen} ref={group}>
          {(GAMES[chosen] ?? []).map((g) => (
            <section key={g} className="part" aria-labelledby={g + '-h'}>
              <div>
                <h2 id={g + '-h'}><Text id={`${g}.title` as TextId} /></h2>
                <p><Text id={`${g}.lead` as TextId} area /></p>
              </div>
              <Slot>{PLAY[g]}</Slot>
            </section>
          ))}
          {chosen === 'books' ? <Books /> : <Exercises group={chosen} />}
        </div>
      )}
    </>
  )
}
