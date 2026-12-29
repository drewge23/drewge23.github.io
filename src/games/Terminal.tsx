import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useContent } from '../core/content'
import { LANGS, useI18n, type Lang } from '../core/i18n'
import { useProgress } from '../core/progress'
import { go } from '../core/router'
import { ACHIEVEMENTS } from '../modules/achievements/data'
import { visibleModules } from '../modules/registry'
import { closest } from './commands.ts'
import { callSparrow } from './Sparrow'

const LISTED = ['help', 'whoami', 'skills', 'books', 'contact', 'play', 'ls', 'open', 'lang', 'clear', 'exit']
/** Not in the help on purpose. */
const HIDDEN = ['coffee', 'sudo', 'sparrow', 'rm', 'vim', 'hello', 'чай', 'кофе', 'tea', 'date', 'pwd', 'cat', 'cd']
const CUP = String.raw`
    ( (
     ) )
  .______.
  |      |]
  \      /
   '----'`

export default function Terminal({ close }: { close: () => void }) {
  const { t, lang, setLang } = useI18n()
  const { shown, text } = useContent()
  const { award, count } = useProgress()
  const [lines, setLines] = useState<{ id: number; ask?: string; say?: ReactNode }[]>([])
  const [now, setNow] = useState('')
  const [past, setPast] = useState<string[]>([])
  const [back, setBack] = useState(0)
  const screen = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), key = useRef(0)

  useEffect(() => { screen.current!.scrollTop = screen.current!.scrollHeight }, [lines])
  useEffect(() => input.current!.focus({ preventScroll: true }), [])

  const tabs = visibleModules('visitor', lang, shown)
  const slug = (path: string) => path.slice(1) || 'home'
  const list = (items: ReactNode[]) => <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>

  const run = (line: string): ReactNode => {
    const [name, ...rest] = line.toLowerCase().split(/\s+/), arg = rest.join(' ')
    switch (name) {
      case 'help': return <>{LISTED.join('  ')}<br />{t({ en: 'And a few that nobody lists.', ru: 'И ещё несколько, о которых никто не пишет.', he: 'ויש עוד כמה שאף אחד לא מזכיר.', fr: 'Et quelques autres dont personne ne parle.' })}</>
      case 'whoami': {
        const open = ACHIEVEMENTS.filter((a) => a.open(shown)), won = open.filter((a) => count(a.counts) >= a.steps).length
        return t({ en: `A guest of ${text('name')}. Cups: ${won} of ${open.length}.`, ru: `Гость. Хозяин: ${text('name')}. Кубков: ${won} из ${open.length}.`, he: `אורחים של ${text('name')}. גביעים: ${won} מתוך ${open.length}.`, fr: `Chez ${text('name')}, en visite. Coupes : ${won} sur ${open.length}.` })
      }
      case 'skills': return list(shown.skills.map((s) => t(s.name)))
      case 'books': {
        const b = shown.books[Math.floor(Math.random() * shown.books.length)]
        return b ? <>{t({ en: 'Try this one:', ru: 'Попробуй эту:', he: 'נסו את זה:', fr: 'Essaie celui-ci :' })} {t(b.title)}{t(b.author) && `, ${t(b.author)}`}</> : t({ en: 'The shelf is empty.', ru: 'Полка пуста.', he: 'המדף ריק.', fr: 'L’étagère est vide.' })
      }
      case 'contact': return list(shown.contacts.map((c) => <a href={c.url!} target="_blank" rel="noreferrer">{c.label}</a>))
      case 'play': return list([
        t({ en: 'home: badminton', ru: 'home: бадминтон', he: 'home: בדמינטון', fr: 'home: badminton' }),
        t({ en: 'exercises: mate in two and three, hold the board, find x, languages, code', ru: 'exercises: мат в два и в три хода, удержи доску, найди икс, языки, код', he: 'exercises: מט בשניים ובשלושה, להחזיק את הלוח, למצוא את x, שפות, קוד', fr: 'exercises: mat en deux et en trois, tenir l’échiquier, trouver x, langues, code' }),
        t({ en: 'poems: words on the fridge', ru: 'poems: слова на холодильнике', he: 'poems: מילים על המקרר', fr: 'poems: des mots sur le frigo' }),
        t({ en: 'about: the globe', ru: 'about: глобус', he: 'about: הגלובוס', fr: 'about: le globe' }),
        t({ en: 'To go there: open exercises', ru: 'Чтобы перейти: open exercises', he: 'כדי להגיע לשם: open exercises', fr: 'Pour y aller : open exercises' }),
      ])
      case 'ls': return tabs.map((m) => slug(m.path) + '/').join('  ')
      case 'cd':
      case 'open': {
        const m = tabs.find((x) => slug(x.path) === arg.replace(/^\/|\/$/g, '') || t(x.label).toLowerCase() === arg)
        if (!m) return t({ en: `Where to? ${tabs.map((x) => slug(x.path)).join(', ')}`, ru: `Куда? ${tabs.map((x) => slug(x.path)).join(', ')}`, he: `לאן? ${tabs.map((x) => slug(x.path)).join(', ')}`, fr: `Où ça ? ${tabs.map((x) => slug(x.path)).join(', ')}` })
        setTimeout(() => go(m.path), 350)
        return `→ ${t(m.label)}`
      }
      case 'lang':
        if (!LANGS.some((l) => l.id === arg)) return LANGS.map((l) => `lang ${l.id}`).join('  ')
        setLang(arg as Lang)
        return 'ok'
      case 'date': return new Date().toLocaleString(lang)
      case 'pwd': return `/home/${text('name').toLowerCase()}/about/skills`
      case 'cat': return t({ en: 'Meow. The sparrow didn’t like that.', ru: 'Мяу. Воробью не понравилось.', he: 'מיאו. זה לא מצא חן בעיני הדרור.', fr: 'Miaou. Le moineau n’a pas aimé.' })
      case 'vim': return t({ en: 'You are in. Getting out is another matter. (Kidding. You are free.)', ru: 'Ты внутри. Вот выйти уже сложнее. (Шутка. Свобода.)', he: 'נכנסתם. לצאת זה כבר סיפור אחר. (סתם. אתם חופשיים.)', fr: 'Te voilà dedans. En sortir, c’est autre chose. (Je plaisante. Tu es libre.)' })
      case 'rm': return t({ en: 'I did ask you not to break anything.', ru: 'Просьба же была: ничего не ломать.', he: 'הייתה בקשה לא לשבור כלום.', fr: 'Je t’avais pourtant demandé de ne rien casser.' })
      case 'sudo': return /coffee|sandwich/.test(arg) ? run('coffee') : t({ en: 'Nice try. This incident will be reported to the sparrow.', ru: 'Неплохая попытка. О ней доложат воробью.', he: 'ניסיון יפה. הדרור יקבל על כך דיווח.', fr: 'Bien essayé. Le moineau en sera informé.' })
      case 'hello': return t({ en: 'Hello, hello.', ru: 'Привет-привет.', he: 'שלום שלום.', fr: 'Salut, salut.' })
      case 'sparrow': return callSparrow() ? t({ en: 'Chirp! On its way.', ru: 'Чирик! Уже летит.', he: 'ציוץ! כבר בדרך.', fr: 'Cui-cui ! Il arrive.' }) : t({ en: 'It flew off. Type it again to call it back.', ru: 'Улетел. Набери ещё раз, и он вернётся.', he: 'הוא עף. הקלידו שוב כדי לקרוא לו.', fr: 'Il s’est envolé. Retape la commande pour le rappeler.' })
      case 'tea': case 'чай': return t({ en: '418: I’m a teapot. Coffee, though…', ru: '418: я чайник. А вот кофе…', he: '418: אני קומקום. אבל קפה…', fr: '418 : je suis une théière. Un café, par contre…' })
      case 'coffee': case 'кофе':
        award('coffee')
        return <><pre aria-hidden="true">{CUP}</pre>{t({ en: 'Here you go. Careful, it’s hot.', ru: 'Держи. Осторожно, горячий.', he: 'בבקשה. זהירות, חם.', fr: 'Et voilà. Attention, c’est chaud.' })}</>
      default: {
        const near = closest(name, LISTED)
        return t({ en: `${name}: no such command.`, ru: `${name}: нет такой команды.`, he: `${name}: אין פקודה כזאת.`, fr: `${name} : commande inconnue.` }) + ' ' + (near ? t({ en: `Did you mean ${near}?`, ru: `Может, ${near}?`, he: `אולי ${near}?`, fr: `Tu voulais dire ${near} ?` }) : t({ en: 'Try help.', ru: 'Попробуй help.', he: 'נסו help.', fr: 'Essaie help.' }))
      }
    }
  }
  const enter = (typed: string) => {
    const line = typed.trim()
    setNow('')
    setBack(0)
    if (!line) return
    setPast((p) => [...p.filter((x) => x !== line), line])
    if (line === 'clear') return setLines([])
    if (line === 'exit') return close()
    const say = run(line)
    setLines((all) => [...all, { id: key.current++, ask: line }, { id: key.current++, say }].slice(-80))
  }
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const n = Math.max(0, Math.min(past.length, back + (e.key === 'ArrowUp' ? 1 : -1)))
      setBack(n)
      setNow(n ? past[past.length - n] : '')
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      const words = /^(open|cd) /.test(now) ? tabs.map((m) => now.split(' ')[0] + ' ' + slug(m.path)) : [...LISTED, ...HIDDEN]
      const full = now && words.find((w) => w.startsWith(now) && w !== now)
      // with nothing to complete, Tab leaves the field as usual
      if (full) { e.preventDefault(); setNow(full) }
    }
  }

  return (
    <div className="terminal" onClick={(e) => { if (e.target === screen.current) input.current!.focus() }}>
      <div className="bar" dir="ltr"><i /><i /><i /><span className="mono">{text('name').toLowerCase()} ~</span><button aria-label={t({ en: 'Close the terminal', ru: 'Закрыть терминал', he: 'לסגור את הטרמינל', fr: 'Fermer le terminal' })} onClick={close}>×</button></div>
      <div className="tty" ref={screen} dir="ltr">
        <div role="log">
          <p>{t({ en: 'Welcome. Type help and press Enter.', ru: 'Привет. Набери help и нажми Enter.', he: 'ברוכים הבאים. הקלידו help ולחצו Enter.', fr: 'Bienvenue. Tape help et appuie sur Entrée.' })}</p>
          {lines.map((l) => l.ask !== undefined ? <p key={l.id} className="ask">$ {l.ask}</p> : <div key={l.id}>{l.say}</div>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); enter(now) }}>
          <span aria-hidden="true">$</span>
          <input ref={input} type="text" value={now} onChange={(e) => setNow(e.target.value)} onKeyDown={keys}
            aria-label={t({ en: 'Command', ru: 'Команда', he: 'פקודה', fr: 'Commande' })} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
        </form>
      </div>
      <div className="quick" dir="ltr">
        {['help', 'whoami', 'skills', 'play'].map((c) => <button key={c} onClick={() => enter(c)}>{c}</button>)}
      </div>
    </div>
  )
}
