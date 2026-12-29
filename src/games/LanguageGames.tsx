import { useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { Choice } from './Choice'
import { FRIENDS, TONGUES } from './languages.ts'
import { Levels } from './Levels'

/** One of five languages, eight sentences in each. */
export function Gaps() {
  const { t, lang } = useI18n()
  const { award, did } = useProgress()
  // not the language the site is being read in
  const [tongue, setTongue] = useState(() => TONGUES.find((x) => x.id !== lang)!)
  const first = (x: typeof tongue) => Math.max(0, x.gaps.findIndex((g) => !did('language', g.id)))
  const [at, setAt] = useState(() => first(tongue))
  const g = tongue.gaps[at], done = did('language', g.id)
  const dir = tongue.rtl ? 'rtl' : 'ltr'
  const [before, after] = g.text.split('___')
  /** Which one was solved just now, on this visit to it. */
  const [solved, setSolved] = useState('')
  const go = (n: number) => { setAt(n); setSolved('') }
  return (
    <div className="box puzzle">
      <div className="choices" role="group" aria-label={t({ en: 'Language', ru: 'Язык', he: 'שפה', fr: 'Langue' })}>
        {TONGUES.map((x) => <button key={x.id} className={'btn' + (x === tongue ? ' save' : '')} aria-pressed={x === tongue} onClick={() => { setTongue(x); setAt(first(x)); setSolved('') }}>{t(x.name)}</button>)}
      </div>
      <Levels count={tongue.gaps.length} at={at} go={go} done={(i) => did('language', tongue.gaps[i].id)} />
      <p className="sentence" lang={tongue.id} dir={dir}>{before}{done && solved === g.id ? <b className="full">{g.options[0]}</b> : <b aria-label={t({ en: 'gap', ru: 'пропуск', he: 'רווח להשלמה', fr: 'mot manquant' })}>&emsp;&emsp;</b>}{after}</p>
      <Choice key={g.id} options={g.options} dir={dir} why={t(g.why)} right={() => { setSolved(g.id); award('language', g.id) }}
        next={at + 1 < tongue.gaps.length ? () => go(at + 1) : undefined} />
    </div>
  )
}

/** Words that look like something else. */
export function Friends() {
  const { t } = useI18n()
  const { award, did } = useProgress()
  const [at, setAt] = useState(() => Math.max(0, FRIENDS.findIndex((f) => !did('language', f.id))))
  const f = FRIENDS[at]
  return (
    <div className="box puzzle">
      <Levels count={FRIENDS.length} at={at} go={setAt} done={(i) => did('language', FRIENDS[i].id)} />
      <p className="hint">{t(f.tongue)}</p>
      <p className="sentence" dir={f.rtl ? 'rtl' : 'ltr'}>{f.text}</p>
      <p>{t({ en: 'What does it mean?', ru: 'Что это значит?', he: 'מה זה אומר?', fr: 'Qu’est-ce que ça veut dire ?' })}</p>
      <Choice key={f.id} options={f.options.map(t)} why={t(f.why)} right={() => award('language', f.id)} next={at + 1 < FRIENDS.length ? () => setAt(at + 1) : undefined} />
    </div>
  )
}
