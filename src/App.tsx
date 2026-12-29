import { useEffect, useState } from 'react'
import { useContent } from './core/content'
import { LANGS, useI18n } from './core/i18n'
import { Link, usePath } from './core/router'
import { CAN_EDIT, useSession } from './core/session'
import { useProgress } from './core/progress'
import { MODULES, visibleModules } from './modules/registry'
import { EditText } from './ui/bits'
import { Sparrow } from './games/Sparrow'
import { BookLink } from './ui/BookLink'
import { Footer } from './ui/Footer'
import { useCursor } from './ui/cursors'
import { Memphis } from './ui/Memphis'
import { NotFound } from './ui/NotFound'

export function App() {
  const { lang, setLang, t } = useI18n()
  const { role, setRole } = useSession()
  const { toast, dismiss } = useProgress()
  const { text, shown } = useContent()
  const name = text('name')
  const path = usePath()
  const [open, setOpen] = useState(false)

  const modules = visibleModules(role, lang, shown)
  const known = MODULES.find((m) => m.path === path)
  const current = modules.find((m) => m.path === path)
  /** The tab exists, but not in this language. */
  const elsewhere = !current && known?.langs && !known.langs.includes(lang) && (role === 'owner' || !known.empty?.(shown))
  const lost = !current && !elsewhere
  useCursor(current?.cursor ?? 'arrow')

  useEffect(() => {
    const page = current ? current.path !== '/' && t(current.label) : lost && '404'
    document.title = page ? `${page} · ${name}` : name
    setOpen(false)
  }, [current?.id, path, lang, name]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open])

  const pub = modules.filter((m) => m.access === 'public')
  const own = modules.filter((m) => m.access === 'owner')
  const tabs = (list: typeof modules) =>
    list.map((m) => (
      <li key={m.id}>
        <Link
          to={m.path}
          style={{ '--tab': m.color } as React.CSSProperties}
          aria-current={m === current ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          {t(m.label)}
        </Link>
      </li>
    ))

  return (
    <div className="shell" style={{ '--tone': current?.color ?? 'var(--yellow)' } as React.CSSProperties}>
      <a className="skip" href="#main">{t({ en: 'Skip to content', ru: 'К содержанию', he: 'דילוג לתוכן', fr: 'Aller au contenu' })}</a>
      <header className={'top' + (open ? ' open' : '')}>
        <div className="mast">
          <div className="brand"><Link to="/">{name}</Link><EditText id="name" /></div>
          <div className="tools">
            {CAN_EDIT && (
              <div className="seg" role="group" aria-label={t({ en: 'View the site as', ru: 'Смотреть как' })}>
                <button aria-pressed={role === 'visitor'} onClick={() => setRole('visitor')}>{t({ en: 'Visitor', ru: 'Гость' })}</button>
                <button aria-pressed={role === 'owner'} onClick={() => setRole('owner')}>{t({ en: 'Me', ru: 'Я' })}</button>
              </div>
            )}
            <div className="seg" role="group" aria-label={t({ en: 'Language', ru: 'Язык', he: 'שפה', fr: 'Langue' })}>
              {LANGS.map((l) => (
                <button key={l.id} lang={l.id} aria-pressed={lang === l.id} aria-label={l.name} onClick={() => setLang(l.id)}>
                  {l.id.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <button className="btn menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
            {open ? t({ en: 'Close', ru: 'Закрыть', he: 'סגירה', fr: 'Fermer' }) : t({ en: 'Menu', ru: 'Меню', he: 'תפריט', fr: 'Menu' })}
          </button>
        </div>
        <nav id="nav" aria-label={t({ en: 'Tabs', ru: 'Вкладки', he: 'לשוניות', fr: 'Onglets' })}>
          <ul>{tabs(pub)}</ul>
          {own.length > 0 && (
            <div className="own">
              <h2>{t({ en: 'Only me', ru: 'Только я' })}</h2>
              <ul>{tabs(own)}</ul>
            </div>
          )}
        </nav>
      </header>

      <div className="stage">
        <main id="main" tabIndex={-1} key={path}>
          {current ? (
            <current.Page />
          ) : !lost ? (
            <div className="box soon">
              <h1>{t({ en: 'This tab only exists in Russian', ru: 'Эта вкладка на другом языке', he: 'הלשונית הזאת קיימת רק ברוסית', fr: 'Cet onglet n’existe qu’en russe' })}</h1>
              <button className="btn" onClick={() => setLang(known!.langs![0])}>{t({ en: 'Switch to Russian', ru: 'Переключить язык', he: 'לעבור לרוסית', fr: 'Passer au russe' })}</button>
            </div>
          ) : (
            <NotFound />
          )}
        </main>
        <Memphis />
        <Sparrow />
      </div>

      {path === '/' && <Footer />}
      {!lost && <BookLink />}
      <div className="toasts" role="status">
        {toast && (
          <div key={toast.key} className={'toast' + (toast.medal ? ' medal' : '')}>
            {toast.medal ? `${t({ en: 'Achievement', ru: 'Достижение', he: 'הישג', fr: 'Succès' })}: ${text(toast.medal)}` : t(toast.text!)}
            {toast.undo && <button className="link" onClick={() => { toast.undo!(); dismiss() }}>{t({ en: 'undo', ru: 'вернуть', he: 'ביטול', fr: 'annuler' })}</button>}
          </div>
        )}
      </div>
    </div>
  )
}
