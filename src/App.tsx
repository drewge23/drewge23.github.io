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
  useCursor(current?.cursor ?? 'arrow')

  useEffect(() => {
    document.title = current && current.path !== '/' ? `${t(current.label)} · ${name}` : name
    setOpen(false)
  }, [current?.id, lang, name]) // eslint-disable-line react-hooks/exhaustive-deps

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
          {t(m.short ?? m.label)}
        </Link>
      </li>
    ))

  return (
    <div className="shell" style={{ '--tone': current?.color ?? 'var(--yellow)' } as React.CSSProperties}>
      <a className="skip" href="#main">{t({ en: 'Skip to content', ru: 'К содержанию' })}</a>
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
            <div className="seg" role="group" aria-label={t({ en: 'Language', ru: 'Язык' })}>
              {LANGS.map((l) => (
                <button key={l.id} lang={l.id} aria-pressed={lang === l.id} aria-label={l.name} onClick={() => setLang(l.id)}>
                  {l.id.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <button className="btn menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
            {open ? t({ en: 'Close', ru: 'Закрыть' }) : t({ en: 'Menu', ru: 'Меню' })}
          </button>
        </div>
        <nav id="nav" aria-label={t({ en: 'Tabs', ru: 'Вкладки' })}>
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
          ) : known?.langs && !known.langs.includes(lang) && (role === 'owner' || !known.empty?.(shown)) ? (
            <div className="box soon">
              <h1>{t({ en: 'This tab only exists in Russian', ru: 'Эта вкладка на другом языке' })}</h1>
              <button className="btn" onClick={() => setLang(known.langs![0])}>{t({ en: 'Switch to Russian', ru: 'Переключить язык' })}</button>
            </div>
          ) : (
            <div className="box soon">
              <h1>{t({ en: 'Nothing here', ru: 'Здесь пусто' })}</h1>
              <p>{t({ en: 'This page doesn’t exist, or it’s private.', ru: 'Такой страницы нет, или она личная.' })}</p>
              <Link to="/" className="btn">{t({ en: 'Go to the overview', ru: 'На главную' })}</Link>
            </div>
          )}
        </main>
        <Memphis />
        <Sparrow />
      </div>

      {path === '/' && <Footer />}
      <BookLink />
      <div className="toasts" role="status">
        {toast && (
          <div key={toast.key} className={'toast' + (toast.medal ? ' medal' : '')}>
            {toast.medal ? `${t({ en: 'Achievement', ru: 'Достижение' })}: ${text(toast.medal)}` : t(toast.text!)}
            {toast.first && shown.booking && <small>{t({ en: 'And a discount on your second session', ru: 'И скидка на вторую встречу' })}</small>}
            {toast.undo && <button className="link" onClick={() => { toast.undo!(); dismiss() }}>{t({ en: 'undo', ru: 'вернуть' })}</button>}
          </div>
        )}
      </div>
    </div>
  )
}
