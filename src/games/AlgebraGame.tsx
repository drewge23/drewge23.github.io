import { useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { check, PROBLEMS, read } from './algebra.ts'
import { Levels } from './Levels'

/** Words with `^{…}` as exponents. A line doesn't break at a plus or a minus. */
const Words = ({ children }: { children: string }) => <>{children.replace(/ ([−+]) /g, '\u00a0$1\u00a0').split(/\^\{(.+?)\}/).map((s, i) => (i % 2 ? <sup key={i}>{s}</sup> : s))}</>

export default function AlgebraGame() {
  const { t } = useI18n()
  const { award, count, did } = useProgress()
  const solved = (i: number) => did('algebra', PROBLEMS[i].id)
  /** Goes on from the first one that isn't solved yet. */
  const [at, setAt] = useState(() => Math.max(0, PROBLEMS.findIndex((_, i) => !solved(i))))
  const [typed, setTyped] = useState('')
  /** What was checked last; typing something new takes the reply away. */
  const [checked, setChecked] = useState<string | null>(null)
  const p = PROBLEMS[at], values = checked === null ? [] : read(checked)
  const verdict = values.length ? check(p, values) : null

  const go = (n: number) => { setAt(n); setTyped(''); setChecked(null) }
  const send = () => {
    const v = read(typed)
    setChecked(typed)
    if (check(p, v).right) award('algebra', p.id)
  }
  const said = checked === null ? t({ en: `Solved: ${count('algebra')} of ${PROBLEMS.length}`, ru: `Решено: ${count('algebra')} из ${PROBLEMS.length}`, he: `נפתרו: ${count('algebra')} מתוך ${PROBLEMS.length}`, fr: `Résolus : ${count('algebra')} sur ${PROBLEMS.length}` })
    : !verdict ? t({ en: 'Write a number, for example 5, 3/4 or 2^6.', ru: 'Напиши число, например 5, 3/4 или 2^6.', he: 'כתבו מספר, למשל \u20665\u2069, \u20663/4\u2069 או \u20662^6\u2069.', fr: 'Écris un nombre, par exemple 5, 3/4 ou 2^6.' })
    : verdict.right ? t({ en: 'Yes, that’s it!', ru: 'Да, верно!', he: 'כן, נכון!', fr: 'Oui, c’est ça !' })
    : verdict.near ? t(verdict.near)
    : t({ en: 'Not this. Try again, or look at the hint.', ru: 'Не то. Попробуй ещё раз или загляни в подсказку.', he: 'לא זה. נסו שוב, או הציצו ברמז.', fr: 'Pas ça. Réessaie, ou regarde l’indice.' })

  return (
    <div className="box puzzle">
      <Levels count={PROBLEMS.length} at={at} go={go} done={solved} />
      {p.from && <p className="hint">{t(p.from)}</p>}
      <div className="equation" dir="ltr">{p.math.map((m) => <div key={m} dangerouslySetInnerHTML={{ __html: `<math>${m}</math>` }} />)}</div>
      <p>{t(p.ask)}</p>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) send() }}>
        <input type="text" dir="ltr" value={typed} onChange={(e) => { setTyped(e.target.value); setChecked(null) }} aria-label={t({ en: 'Your answer', ru: 'Твой ответ', he: 'התשובה שלכם', fr: 'Ta réponse' })}
          placeholder={t({ en: 'Your answer', ru: 'Твой ответ', he: 'התשובה שלכם', fr: 'Ta réponse' })} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="done" />
        <button className="btn save">{t({ en: 'Check', ru: 'Проверить', he: 'בדיקה', fr: 'Vérifier' })}</button>
        {verdict?.right && at + 1 < PROBLEMS.length && <button type="button" className="btn" onClick={() => go(at + 1)}>{t({ en: 'Next one', ru: 'Дальше', he: 'הבא', fr: 'Suivant' })}</button>}
      </form>
      <p role="status">{said}</p>
      <div key={at}>
        <details><summary>{t({ en: 'A hint', ru: 'Подсказка', he: 'רמז', fr: 'Un indice' })}</summary><p><Words>{t(p.hint)}</Words></p></details>
        <details><summary>{t({ en: 'The solution', ru: 'Решение', he: 'הפתרון', fr: 'La solution' })}</summary><p><Words>{t(p.solution)}</Words></p></details>
      </div>
    </div>
  )
}
