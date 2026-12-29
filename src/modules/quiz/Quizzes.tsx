import { useEffect, useRef, useState } from 'react'
import { TEXTS, type TextId } from '../../content/site'
import { useContent } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { useProgress } from '../../core/progress'
import { load, save } from '../../core/storage'
import { EditText, Text } from '../../ui/bits'
import { useOwner } from '../../ui/entries'
import { blank, fits, happiness, listOf, nextGap, ranked, REASONS, REVERSED, SIZE, STATEMENTS, THINGS, thing, TOP, type Kind, type Result } from './quiz.ts'

const KINDS: { kind: Kind; count: number; color: string; size: L }[] = [
  { kind: 'happy', count: STATEMENTS, color: 'var(--yellow)', size: { en: '29 statements', ru: '29 утверждений', he: '29 היגדים', fr: '29 affirmations' } },
  { kind: 'fit', count: THINGS, color: 'var(--mint)', size: { en: '12 things to do, 5 answers each', ru: '12 занятий, по 5 ответов', he: '12 פעילויות, 5 תשובות לכל אחת', fr: '12 activités, 5 réponses pour chacune' } },
]
const AGREE: L[] = [
  { en: 'Strongly disagree', ru: 'Совсем не про меня', he: 'ממש לא נכון לגביי', fr: 'Pas du tout d’accord' }, { en: 'Disagree', ru: 'Не про меня', he: 'לא נכון לגביי', fr: 'Pas d’accord' }, { en: 'Rather disagree', ru: 'Скорее не про меня', he: 'די לא נכון לגביי', fr: 'Plutôt pas d’accord' },
  { en: 'Rather agree', ru: 'Скорее про меня', he: 'די נכון לגביי', fr: 'Plutôt d’accord' }, { en: 'Agree', ru: 'Про меня', he: 'נכון לגביי', fr: 'D’accord' }, { en: 'Strongly agree', ru: 'Точно про меня', he: 'נכון מאוד לגביי', fr: 'Tout à fait d’accord' },
]
/** Same order as in `fits`. */
const WHY: L[] = [
  { en: 'It suits me, and keeping it up would be easy', ru: 'Это моё, и продолжать было бы легко', he: 'זה מתאים לי, ויהיה קל להתמיד', fr: 'Ça me correspond, et continuer serait facile' },
  { en: 'I’d like it and stay curious', ru: 'Мне бы нравилось и было бы интересно', he: 'זה ימצא חן בעיניי ויישאר מעניין', fr: 'Ça me plairait et resterait intéressant' },
  { en: 'It matters to me, even on days when it’s no fun', ru: 'Для меня это важно, даже когда не в радость', he: 'זה חשוב לי, גם בימים שזה לא כיף', fr: 'C’est important pour moi, même les jours sans plaisir' },
  { en: 'Skipping it would make me ashamed or uneasy', ru: 'Пропускать было бы стыдно или тревожно', he: 'אם אדלג על זה, ארגיש בושה או אי־נוחות', fr: 'Ne pas le faire me donnerait de la honte ou de l’inquiétude' },
  { en: 'Other people expect it, or life demands it', ru: 'Этого ждут другие или требуют обстоятельства', he: 'אנשים אחרים מצפים לזה, או שהנסיבות דורשות', fr: 'D’autres l’attendent de moi, ou la vie l’exige' },
]
const list = (id: 'happy.items' | 'fit.items', count: number, text: (id: TextId) => string, t: (l: L) => string) => listOf(text(id), t(TEXTS[id]), count)

/** Two questionnaires. Answers and results stay in the visitor's browser. */
export function Quizzes() {
  const { t, lang } = useI18n()
  const { text } = useContent()
  const { say } = useProgress()
  const owner = useOwner()
  const [open, setOpen] = useState<Kind | null>(null)
  const [drafts, setDrafts] = useState<Partial<Record<Kind, number[]>>>(() => load('quiz.drafts', {}))
  const [results, setResults] = useState<Result[]>(() => load('quiz.results', []))
  const [shown, setShown] = useState<string | null>(null)
  const listBox = useRef<HTMLDivElement>(null)

  const answersOf = (kind: Kind) => (drafts[kind]?.length === SIZE[kind] ? drafts[kind] : blank(kind))
  const keepDraft = (kind: Kind, answers?: number[]) => {
    const next = { ...drafts, [kind]: answers }
    setDrafts(next)
    save('quiz.drafts', next)
  }
  // read again before writing: another tab may have added one
  const change = (how: (all: Result[]) => Result[]) => {
    const next = how(load('quiz.results', results))
    setResults(next)
    return save('quiz.results', next)
  }
  const finish = (kind: Kind, answers: number[]) => {
    const base = { id: crypto.randomUUID(), at: new Date().toISOString() }
    const result: Result = kind === 'happy' ? { ...base, kind, score: happiness(answers) } : { ...base, kind, scores: fits(answers) }
    const kept = change((all) => [result, ...all])
    keepDraft(kind)
    setOpen(null)
    setShown(result.id)
    if (!kept) say({ en: 'This browser doesn’t let sites keep anything, so the result will be gone when you leave.', ru: 'Этот браузер не разрешает сайтам ничего хранить, поэтому результат пропадёт, когда ты уйдёшь.', he: 'הדפדפן הזה לא מאפשר לאתרים לשמור דבר, ולכן התוצאה תיעלם כשתצאו.', fr: 'Ce navigateur ne laisse rien enregistrer aux sites, donc le résultat disparaîtra quand tu partiras.' })
    requestAnimationFrame(() => { listBox.current?.focus({ preventScroll: true }); listBox.current?.scrollIntoView({ block: 'start' }) })
  }
  const remove = (r: Result) => {
    const before = results
    change((all) => all.filter((x) => x.id !== r.id))
    say({ en: 'Result deleted', ru: 'Результат удалён', he: 'התוצאה נמחקה', fr: 'Résultat supprimé' }, () => change(() => before))
  }

  const day = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' })
  const number = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <section className="part" aria-labelledby="quiz-h">
      <div>
        <h2 id="quiz-h"><Text id="quiz.title" /></h2>
        <p><Text id="quiz.lead" area /></p>
      </div>

      {open ? (
        <Run key={open} kind={open} answers={answersOf(open)} keep={(a) => keepDraft(open, a)} finish={(a) => finish(open, a)} close={() => setOpen(null)} />
      ) : (
        <div className="quizzes">
          {KINDS.map(({ kind, count, color, size }) => {
            const done = answersOf(kind).filter(Boolean).length
            return (
              <article key={kind} className="box" style={{ background: `linear-gradient(${color} 0 10px, var(--ink) 10px 12px, var(--white) 12px)` }}>
                <h3 className="name"><Text id={`${kind}.title`} /></h3>
                <p><Text id={`${kind}.about`} area /></p>
                <small>{t(size)}</small>
                <div className="toolbar">
                  <button className="btn save" onClick={() => setOpen(kind)}>
                    {done ? t({ en: 'Go on', ru: 'Продолжить', he: 'להמשיך', fr: 'Continuer' }) : results.some((r) => r.kind === kind) ? t({ en: 'Fill in again', ru: 'Пройти ещё раз', he: 'למלא שוב', fr: 'Refaire' }) : t({ en: 'Begin', ru: 'Начать', he: 'להתחיל', fr: 'Commencer' })}
                  </button>
                  {done > 0 && <button className="link" onClick={() => keepDraft(kind)}>{t({ en: 'start over', ru: 'начать заново', he: 'להתחיל מחדש', fr: 'recommencer' })}</button>}
                </div>
                {owner && (
                  <div className="owner-row">
                    <small>{t({ en: 'Wording', ru: 'Формулировки' })}</small>
                    <EditText id={`${kind}.items`} area rows={14} lines={count} name={{ en: 'Wording', ru: 'Формулировки' }} hint={kind === 'happy'
                      ? { en: `One statement per line, ${count} lines. Agreeing with numbers ${REVERSED.join(', ')} lowers the score, so these have to be the sad ones.`, ru: `По одному утверждению в строке, всего ${count}. Согласие с номерами ${REVERSED.join(', ')} снижает балл, поэтому грустными должны быть именно они.` }
                      : { en: `One per line, ${count} lines: name, colon, a few words about it.`, ru: `По одному в строке, всего ${count}: название, двоеточие, пара слов о нём.` }} />
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {results.length > 0 && !open && (
        <div className="results" ref={listBox} tabIndex={-1} role="group" aria-labelledby="results-h">
          <h3 id="results-h" className="name">{t({ en: 'Your results', ru: 'Твои результаты', he: 'התוצאות שלכם', fr: 'Tes résultats' })}</h3>
          <div className="box">
            <ul className="points">
              {results.map((r, i) => {
                const on = r.id === shown
                const before = results.slice(i + 1).find((x) => x.kind === 'happy')
                return (
                  <li key={r.id} className={on ? 'on' : ''}>
                    <h3>
                      <button aria-expanded={on} onClick={() => setShown(on ? null : r.id)}>
                        <i aria-hidden="true" />
                        <span className="what"><span>{text(`${r.kind}.title`)}</span><small>{day.format(new Date(r.at))}</small></span>
                        <b className="got">{r.kind === 'happy' ? t({ en: `${number.format(r.score)} of 6`, ru: `${number.format(r.score)} из 6`, he: `${number.format(r.score)} מתוך 6`, fr: `${number.format(r.score)} sur 6` }) : thing(list('fit.items', THINGS, text, t)[ranked(r.scores)[0]]).name}</b>
                        <span className="sign" aria-hidden="true" />
                      </button>
                    </h3>
                    {on && (
                      <div className="inside">
                        {r.kind === 'happy' ? <Happy score={r.score} before={before?.kind === 'happy' ? before.score : undefined} show={number.format} /> : <Fit scores={r.scores} />}
                        <button className="link" onClick={() => remove(r)}>{t({ en: 'delete this result', ru: 'удалить этот результат', he: 'למחוק את התוצאה הזאת', fr: 'supprimer ce résultat' })}</button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}

function Happy({ score, before, show }: { score: number; before?: number; show: (n: number) => string }) {
  const { t } = useI18n()
  const gap = before === undefined ? 0 : Math.round(score * 100) / 100 - Math.round(before * 100) / 100
  return (
    <>
      <div className="meter" aria-hidden="true"><i style={{ insetInlineStart: `${((score - 1) / 5) * 100}%` }} /><span>1</span><span>6</span></div>
      <p>
        {t({ en: '1 is the lowest, 6 the highest, 3.5 is the middle.', ru: '1 это минимум, 6 максимум, 3,5 середина.', he: '1 הוא הנמוך ביותר, 6 הגבוה ביותר, ו־3.5 הוא האמצע.', fr: '1 est le minimum, 6 le maximum, 3,5 le milieu.' })}{' '}
        {before !== undefined && (Math.abs(gap) < 0.005
          ? t({ en: 'The same as the time before.', ru: 'Столько же, сколько в прошлый раз.', he: 'כמו בפעם הקודמת.', fr: 'Comme la fois précédente.' })
          : gap > 0 ? t({ en: `${show(gap)} higher than the time before.`, ru: `На ${show(gap)} выше, чем в прошлый раз.`, he: `גבוה ב־${show(gap)} מהפעם הקודמת.`, fr: `${show(gap)} de plus que la fois précédente.` })
          : t({ en: `${show(-gap)} lower than the time before.`, ru: `На ${show(-gap)} ниже, чем в прошлый раз.`, he: `נמוך ב־${show(-gap)} מהפעם הקודמת.`, fr: `${show(-gap)} de moins que la fois précédente.` }))}
      </p>
      <p>{t({
        en: 'This is a snapshot of how things feel now, not a diagnosis. Fill it in again in a month or so and compare. If it has been hard for a while, talk to someone you trust or to a specialist.',
        ru: 'Это снимок того, как всё ощущается сейчас, а не диагноз. Пройди ещё раз где-нибудь через месяц и сравни. Если тяжело уже давно, поговори с тем, кому доверяешь, или со специалистом.', he: 'זו תמונת מצב של איך שהדברים מרגישים עכשיו, לא אבחון. מלאו שוב בעוד חודש בערך והשוו. אם קשה לכם כבר זמן מה, דברו עם מישהו שאתם סומכים עליו או עם איש מקצוע.', fr: 'C’est un instantané de ce que tu ressens maintenant, pas un diagnostic. Refais-le dans un mois environ et compare. Si c’est dur depuis un moment, parles-en à quelqu’un de confiance ou à un spécialiste.',
      })}</p>
    </>
  )
}

function Fit({ scores }: { scores: number[] }) {
  const { t, lang } = useI18n()
  const { text } = useContent()
  const things = list('fit.items', THINGS, text, t).map(thing)
  const number = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'exceptZero' })
  const show = (i: number) => number.format(scores[i]).replace('-', '−')
  const order = ranked(scores)
  return (
    <>
      <p>{t({ en: 'These four suit you best. Start with one or two and give them a few weeks.', ru: 'Эти четыре подходят тебе больше всего. Начни с одного или двух и дай им несколько недель.', he: 'ארבעת אלה מתאימים לכם ביותר. התחילו באחד או שניים ותנו להם כמה שבועות.', fr: 'Ces quatre-là te conviennent le mieux. Commence par un ou deux et donne-leur quelques semaines.' })}</p>
      <ol className="best">{order.slice(0, TOP).map((i) => <li key={i}><b>{things[i].name}</b> <small>{show(i)}</small><p>{things[i].about}</p></li>)}</ol>
      <p>{t({ en: 'The rest, from −6 to +6:', ru: 'Остальные, от −6 до +6:', he: 'השאר, מ־\u2066−6\u2069 עד \u2066+6\u2069:', fr: 'Le reste, de −6 à +6 :' })}</p>
      <ol className="best rest" start={TOP + 1}>{order.slice(TOP).map((i) => <li key={i}>{things[i].name} <small>{show(i)}</small></li>)}</ol>
    </>
  )
}

function Run({ kind, answers: start, keep, finish, close }: { kind: Kind; answers: number[]; keep: (a: number[]) => void; finish: (a: number[]) => void; close: () => void }) {
  const { t } = useI18n()
  const { text } = useContent()
  const [answers, setAnswers] = useState(start)
  const each = kind === 'happy' ? 1 : REASONS, count = SIZE[kind] / each
  const [at, setAt] = useState(() => Math.max(0, Math.floor(nextGap(start) / each)))
  const box = useRef<HTMLDivElement>(null)
  const items = list(kind === 'happy' ? 'happy.items' : 'fit.items', count, text, t)

  useEffect(() => { box.current?.focus({ preventScroll: true }) }, [])
  // a page of the second one is taller than a phone, so every page starts at its top; the statements stay where they are
  const page = kind === 'fit' ? at : 0
  useEffect(() => { box.current?.scrollIntoView({ block: 'start' }) }, [page])

  const put = (i: number, value: number) => {
    const next = answers.map((a, j) => (j === i ? value : a))
    setAnswers(next)
    keep(next)
    return next
  }
  const step = (now = answers) => (at + 1 < count ? setAt(at + 1) : finish(now))
  const full = answers.slice(at * each, (at + 1) * each).every(Boolean)
  const { name, about } = thing(items[at])

  return (
    <div className="box quiz" ref={box} tabIndex={-1} role="group" aria-label={text(`${kind}.title`)}>
      <div className="quiz-far"><progress max={count} value={at + 1} aria-hidden="true" /><small>{at + 1} / {count}</small></div>
      {kind === 'happy' ? (
        <>
          <p>{t({ en: 'How much do you agree? Go by your first thought, and by how things usually are.', ru: 'Насколько это про тебя? Отвечай первое, что приходит в голову, и так, как бывает обычно.', he: 'עד כמה זה נכון לגביכם? ענו לפי המחשבה הראשונה, ולפי מה שקורה בדרך כלל.', fr: 'À quel point es-tu d’accord ? Suis ta première idée, et pense à ce qui se passe d’habitude.' })}</p>
          <p className="says" aria-live="polite">{items[at]}</p>
          <div className="answers" role="group" aria-label={t({ en: 'Your answer', ru: 'Твой ответ', he: 'התשובה שלכם', fr: 'Ta réponse' })}>
            {AGREE.map((l, i) => (
              // the second press of a double click must not answer the next statement
              <button key={i} aria-pressed={answers[at] === i + 1} onClick={(e) => { if (e.detail < 2) step(put(at, i + 1)) }}><b>{i + 1}</b> {t(l)}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div aria-live="polite"><p className="says">{name}</p>{about && <p>{about}</p>}</div>
          <p>{t({ en: 'Imagine doing this every week for a long time. Why would you keep it up? 1 is “not at all my reason”, 7 is “very much so”.', ru: 'Представь, что делаешь это каждую неделю, и долго. Что помогало бы не бросить? 1 значит «совсем не это», 7 значит «именно это».', he: 'דמיינו שאתם עושים את זה כל שבוע, לאורך זמן. למה תתמידו? 1 פירושו ״ממש לא הסיבה שלי״, 7 פירושו ״בהחלט כן״.', fr: 'Imagine faire cela chaque semaine, pendant longtemps. Pourquoi continuerais-tu ? 1 veut dire « pas du tout pour ça », 7 « tout à fait ».' })}</p>
          {WHY.map((why, w) => {
            const i = at * REASONS + w
            return (
              <div key={w} className="why" role="group" aria-label={t(why)}>
                <span>{t(why)}</span>
                <div className="seg" dir="ltr">{[1, 2, 3, 4, 5, 6, 7].map((n) => <button key={n} aria-pressed={answers[i] === n} onClick={() => put(i, n)}>{n}</button>)}</div>
              </div>
            )
          })}
        </>
      )}
      <div className="toolbar">
        {kind === 'fit' && <button className="btn save" disabled={!full} onClick={() => step()}>{at + 1 < count ? t({ en: 'Next', ru: 'Дальше', he: 'הבא', fr: 'Suivant' }) : t({ en: 'See the result', ru: 'Узнать результат', he: 'לתוצאה', fr: 'Voir le résultat' })}</button>}
        {kind === 'happy' && full && <button className="btn" onClick={() => step()}>{t({ en: 'Next', ru: 'Дальше', he: 'הבא', fr: 'Suivant' })}</button>}
        {at > 0 && <button className="btn" onClick={() => setAt(at - 1)}>{t({ en: 'Back', ru: 'Назад', he: 'חזרה', fr: 'Retour' })}</button>}
        <button className="link" onClick={close}>{t({ en: 'finish later', ru: 'закончить потом', he: 'לסיים אחר כך', fr: 'finir plus tard' })}</button>
      </div>
    </div>
  )
}
