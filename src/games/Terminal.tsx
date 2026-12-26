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
      case 'help': return <>{LISTED.join('  ')}<br />{t({ en: 'And a few that nobody lists.', ru: 'И ещё несколько, о которых никто не пишет.' })}</>
      case 'whoami': {
        const open = ACHIEVEMENTS.filter((a) => a.open(shown)), won = open.filter((a) => count(a.counts) >= a.steps).length
        return t({ en: `A guest of ${text('name')}. Cups: ${won} of ${open.length}.`, ru: `Гость. Хозяин: ${text('name')}. Кубков: ${won} из ${open.length}.` })
      }
      case 'skills': return list(shown.skills.map((s) => t(s.name)))
      case 'books': {
        const b = shown.books[Math.floor(Math.random() * shown.books.length)]
        return b ? <>{t({ en: 'Try this one:', ru: 'Попробуй эту:' })} {t(b.title)}{t(b.author) && `, ${t(b.author)}`}</> : t({ en: 'The shelf is empty.', ru: 'Полка пуста.' })
      }
      case 'contact': return list(shown.contacts.map((c) => <a href={c.url!} target="_blank" rel="noreferrer">{c.label}</a>))
      case 'play': return list([
        t({ en: 'home: badminton', ru: 'home: бадминтон' }),
        t({ en: 'exercises: mate in two and three, hold the board, make 24, the last stone', ru: 'exercises: мат в два и в три хода, удержи доску, собери 24, последний камень' }),
        t({ en: 'mindfulness: the breathing garden', ru: 'mindfulness: сад дыхания' }),
        t({ en: 'poems: words on the fridge', ru: 'poems: слова на холодильнике' }),
        t({ en: 'about: the globe', ru: 'about: глобус' }),
        t({ en: 'To go there: open exercises', ru: 'Чтобы перейти: open exercises' }),
      ])
      case 'ls': return tabs.map((m) => slug(m.path) + '/').join('  ')
      case 'cd':
      case 'open': {
        const m = tabs.find((x) => slug(x.path) === arg.replace(/^\/|\/$/g, '') || t(x.label).toLowerCase() === arg)
        if (!m) return t({ en: `Where to? ${tabs.map((x) => slug(x.path)).join(', ')}`, ru: `Куда? ${tabs.map((x) => slug(x.path)).join(', ')}` })
        setTimeout(() => go(m.path), 350)
        return `→ ${t(m.label)}`
      }
      case 'lang':
        if (!LANGS.some((l) => l.id === arg)) return LANGS.map((l) => `lang ${l.id}`).join('  ')
        setLang(arg as Lang)
        return 'ok'
      case 'date': return new Date().toLocaleString(lang)
      case 'pwd': return `/home/${text('name').toLowerCase()}/about/skills`
      case 'cat': return t({ en: 'Meow. The sparrow didn’t like that.', ru: 'Мяу. Воробью не понравилось.' })
      case 'vim': return t({ en: 'You are in. Getting out is another matter. (Kidding. You are free.)', ru: 'Ты внутри. Вот выйти уже сложнее. (Шутка. Свобода.)' })
      case 'rm': return t({ en: 'I did ask you not to break anything.', ru: 'Просьба же была: ничего не ломать.' })
      case 'sudo': return /coffee|sandwich/.test(arg) ? run('coffee') : t({ en: 'Nice try. This incident will be reported to the sparrow.', ru: 'Неплохая попытка. О ней доложат воробью.' })
      case 'hello': return t({ en: 'Hello, hello.', ru: 'Привет-привет.' })
      case 'sparrow': return callSparrow() ? t({ en: 'Chirp! On its way.', ru: 'Чирик! Уже летит.' }) : t({ en: 'It flew off. Type it again to call it back.', ru: 'Улетел. Набери ещё раз, и он вернётся.' })
      case 'tea': case 'чай': return t({ en: '418: I’m a teapot. Coffee, though…', ru: '418: я чайник. А вот кофе…' })
      case 'coffee': case 'кофе':
        award('coffee')
        return <><pre aria-hidden="true">{CUP}</pre>{t({ en: 'Here you go. Careful, it’s hot.', ru: 'Держи. Осторожно, горячий.' })}</>
      default: {
        const near = closest(name, LISTED)
        return t({ en: `${name}: no such command.`, ru: `${name}: нет такой команды.` }) + ' ' + (near ? t({ en: `Did you mean ${near}?`, ru: `Может, ${near}?` }) : t({ en: 'Try help.', ru: 'Попробуй help.' }))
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
      <div className="bar" dir="ltr"><i /><i /><i /><span className="mono">{text('name').toLowerCase()} ~</span><button aria-label={t({ en: 'Close the terminal', ru: 'Закрыть терминал' })} onClick={close}>×</button></div>
      <div className="tty" ref={screen} dir="ltr">
        <div role="log">
          <p>{t({ en: 'Welcome. Type help and press Enter.', ru: 'Привет. Набери help и нажми Enter.' })}</p>
          {lines.map((l) => l.ask !== undefined ? <p key={l.id} className="ask">$ {l.ask}</p> : <div key={l.id}>{l.say}</div>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); enter(now) }}>
          <span aria-hidden="true">$</span>
          <input ref={input} type="text" value={now} onChange={(e) => setNow(e.target.value)} onKeyDown={keys}
            aria-label={t({ en: 'Command', ru: 'Команда' })} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
        </form>
      </div>
      <div className="quick" dir="ltr">
        {['help', 'whoami', 'skills', 'play'].map((c) => <button key={c} onClick={() => enter(c)}>{c}</button>)}
      </div>
    </div>
  )
}
