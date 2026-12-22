import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { LEVELS, QUESTS, useXp } from '../../core/xp'
import { CURSORS, cursorSvg, useCursor } from '../../ui/cursors'

export function Levels() {
  const { t } = useI18n()
  const { xp, level, count, award, reset } = useXp()
  const { cursor, setCursor } = useCursor()
  const { reviews } = useContent()
  // nothing to flip through yet = no quest
  const quests = QUESTS.filter((q) => q.id !== 'review' || reviews.length > 1)
  const next = LEVELS[level + 1]

  return (
    <>
      <h1 className="title">{t({ en: 'Level', ru: 'Уровень' })} <span className="boxed" style={{ background: 'var(--purple)' }}>{level + 1}. {t(LEVELS[level].name)}</span></h1>
      <p className="lead">
        {next
          ? t({ en: `${xp} XP. ${next.at - xp} more and a new cursor is yours.`, ru: `${xp} XP. Ещё ${next.at - xp}, и откроется новый курсор.` })
          : t({ en: `${xp} XP. Top level, for now.`, ru: `${xp} XP. Пока это максимум.` })}
      </p>

      <section aria-labelledby="cursors-h">
        <h2 id="cursors-h">{t({ en: 'Your cursor', ru: 'Твой курсор' })}</h2>
        <ul className="cursors">
          {LEVELS.map((l, i) => {
            const open = i <= level
            const on = cursor === l.cursor
            return (
              <li key={l.cursor}>
                <button className={'btn ' + (on ? 'on' : '')} disabled={!open} aria-pressed={on} onClick={() => { setCursor(l.cursor); if (i > 0) award('cursor') }}>
                  <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: cursorSvg(l.cursor, open ? '#FF5FA2' : '#FFFFFF', 44) }} />
                  {t(CURSORS[l.cursor].name)}
                  <small>{open ? (on ? t({ en: 'in use', ru: 'выбран' }) : t({ en: 'use it', ru: 'выбрать' })) : t({ en: `level ${i + 1}`, ru: `уровень ${i + 1}` })}</small>
                </button>
              </li>
            )
          })}
        </ul>
        <button className="link" onClick={() => setCursor(cursor === 'system' ? 'arrow' : 'system')}>
          {cursor === 'system' ? t({ en: 'bring the custom cursor back', ru: 'вернуть необычный курсор' }) : t({ en: 'use my normal cursor', ru: 'оставить обычный курсор' })}
        </button>
      </section>

      <section className="box quests" aria-labelledby="quests-h">
        <h2 id="quests-h">{t({ en: 'Ways to earn XP', ru: 'Как заработать XP' })}</h2>
        <ul>
          {quests.map((q) => {
            const n = Math.min(q.steps, count(q.id))
            return (
              <li key={q.id} className={n === q.steps ? 'done' : ''}>
                <span className="tick" aria-hidden="true">{n === q.steps ? '✓' : ''}</span>
                <span>{t(q.name)}</span>
                <span className="mono">{n}/{q.steps}</span>
                <b className="mono">+{q.xp * q.steps}</b>
              </li>
            )
          })}
        </ul>
        <button className="link" onClick={reset}>{t({ en: 'start over from zero', ru: 'начать с нуля' })}</button>
      </section>
    </>
  )
}
