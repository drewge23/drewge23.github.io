import { useRef, useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { run, TASKS, type Verdict } from './functions.ts'
import { Levels } from './Levels'

/** Drafts stay in the visitor's browser. */
export default function FunctionsGame() {
  const { t } = useI18n()
  const { award, did } = useProgress()
  const [at, setAt] = useState(() => Math.max(0, TASKS.findIndex((x) => !did('code', x.id))))
  const [drafts, setDrafts] = useState(() => load<Record<string, string>>('code', {}))
  const [verdict, setVerdict] = useState<Verdict | 'late' | 'running' | null>(null)
  const task = TASKS[at], code = drafts[task.id] ?? task.start
  /** The answer to an old version or another task doesn't count. */
  const turn = useRef(0)

  const go = (n: number) => { turn.current++; setAt(n); setVerdict(null) }
  const write = (s: string) => {
    turn.current++
    const next = { ...drafts, [task.id]: s }
    setDrafts(next)
    save('code', next)
    setVerdict(null)
  }
  const check = async () => {
    const mine = ++turn.current
    setVerdict('running')
    const v = await run(task, code)
    if (mine !== turn.current) return
    setVerdict(v ?? 'late')
    if (v?.ok) award('code', task.id)
  }
  const good = verdict !== null && typeof verdict === 'object' && verdict.ok
  return (
    <div className="box puzzle">
      <Levels count={TASKS.length} at={at} go={go} done={(i) => did('code', TASKS[i].id)} />
      <h3 className="name">{t(task.title)}</h3>
      <p>{t(task.text)}</p>
      <p className="mono" dir="ltr">{task.name}({task.tests[0][0].map((a) => JSON.stringify(a)).join(', ')}) → {JSON.stringify(task.tests[0][1])}</p>
      <textarea className="code" dir="ltr" rows={Math.max(6, code.split('\n').length + 1)} value={code} onChange={(e) => write(e.target.value)}
        aria-label={t({ en: 'Your code', ru: 'Твой код', he: 'הקוד שלכם', fr: 'Ton code' })} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off" />
      <div className="toolbar">
        <button className="btn save" onClick={check}>{t({ en: 'Run', ru: 'Запустить', he: 'הרצה', fr: 'Lancer' })}</button>
        {code !== task.start && <button className="btn" onClick={() => write(task.start)}>{t({ en: 'Start over', ru: 'Заново', he: 'מהתחלה', fr: 'Recommencer' })}</button>}
        {good && at + 1 < TASKS.length && <button className="btn" onClick={() => go(at + 1)}>{t({ en: 'Next one', ru: 'Дальше', he: 'הבא', fr: 'Suivant' })}</button>}
      </div>
      <div role="status">
        {verdict === 'running' ? <p>{t({ en: 'Running…', ru: 'Выполняется…', he: 'רץ…', fr: 'En cours…' })}</p>
          : verdict === 'late' ? <p>{t({ en: 'It took more than two seconds, so it was stopped. An endless loop, perhaps?', ru: 'Прошло больше двух секунд, и код остановлен. Может, бесконечный цикл?', he: 'זה לקח יותר משתי שניות, ולכן הקוד נעצר. אולי לולאה אינסופית?', fr: 'Plus de deux secondes, donc le code a été arrêté. Une boucle infinie, peut-être ?' })}</p>
          : !verdict ? null
          : verdict.ok ? <p><b>{t({ en: 'All tests passed!', ru: 'Все проверки пройдены!', he: 'כל הבדיקות עברו!', fr: 'Tous les tests passent !' })}</b></p>
          : 'error' in verdict ? <p className="mono" dir="ltr">{verdict.error}</p>
          : <p className="mono" dir="ltr">{task.name}({verdict.args.map((a) => JSON.stringify(a)).join(', ')}) → {verdict.got}, {t({ en: 'should be', ru: 'а должно быть', he: 'צריך להיות', fr: 'attendu :' })} {verdict.want}</p>}
      </div>
      <div key={task.id}>
        <details><summary>{t({ en: 'A hint', ru: 'Подсказка', he: 'רמז', fr: 'Un indice' })}</summary><p>{t(task.hint)}</p></details>
        <details><summary>{t({ en: 'The solution', ru: 'Решение', he: 'הפתרון', fr: 'La solution' })}</summary><pre className="code" dir="ltr">{task.solution}</pre></details>
      </div>
    </div>
  )
}
