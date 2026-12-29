import { useState } from 'react'
import { useI18n } from '../core/i18n'

/** Three answers, the first one right; shuffled once. Give it a `key`, so that a new question starts afresh. */
export function Choice({ options, right, why, next, dir }: { options: string[]; right: () => void; why: string; next?: () => void; dir?: 'ltr' | 'rtl' }) {
  const { t } = useI18n()
  const [order] = useState(() => options.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i))
  const [pressed, setPressed] = useState<number[]>([])
  const solved = pressed.includes(0)
  return (
    <>
      <div className="choices" role="group" aria-label={t({ en: 'Answers', ru: 'Ответы', he: 'תשובות', fr: 'Réponses' })}>
        {order.map((i) => (
          <button key={i} dir={dir} className={'btn' + (pressed.includes(i) ? (i ? ' wrong' : ' right') : '')} disabled={solved || pressed.includes(i)}
            onClick={() => { setPressed([...pressed, i]); if (!i) right() }}>{options[i]}</button>
        ))}
      </div>
      <p role="status">{solved ? <><b>{t({ en: 'Yes!', ru: 'Верно!', he: 'נכון!', fr: 'Oui !' })}</b> {why}</> : pressed.length ? t({ en: 'Not this one. Try another.', ru: 'Не то. Попробуй другой ответ.', he: 'לא זאת. נסו תשובה אחרת.', fr: 'Pas celle-là. Essaies-en une autre.' }) : ''}</p>
      {solved && next && <button className="btn save" onClick={next}>{t({ en: 'Next one', ru: 'Дальше', he: 'הבא', fr: 'Suivant' })}</button>}
    </>
  )
}
