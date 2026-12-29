import { useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { Choice } from './Choice'
import { Levels } from './Levels'
import { SNIPPETS } from './output.ts'

export default function OutputGame() {
  const { t } = useI18n()
  const { award, did } = useProgress()
  const [at, setAt] = useState(() => Math.max(0, SNIPPETS.findIndex((s) => !did('code', s.id))))
  const s = SNIPPETS[at]
  return (
    <div className="box puzzle">
      <Levels count={SNIPPETS.length} at={at} go={setAt} done={(i) => did('code', SNIPPETS[i].id)} />
      <p className="hint">{s.in}</p>
      <pre className="code" dir="ltr" tabIndex={0}>{s.code}</pre>
      <Choice key={s.id} dir="ltr" options={s.options.map((o) => (o === '(error)' ? t({ en: 'an error', ru: 'ошибку', he: 'שגיאה', fr: 'une erreur' }) : o))} why={t(s.why)}
        right={() => award('code', s.id)} next={at + 1 < SNIPPETS.length ? () => setAt(at + 1) : undefined} />
    </div>
  )
}
