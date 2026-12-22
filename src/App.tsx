import { useEffect, useState } from 'react'
import { useContent } from './core/content'
import { LANGS, useI18n } from './core/i18n'
import { Link, usePath } from './core/router'
import { CAN_EDIT, useSession } from './core/session'
import { LEVELS, useXp } from './core/xp'
import { MODULES, visibleModules } from './modules/registry'
import { Soon } from './modules/soon/Soon'
import { EditText } from './ui/bits'
import { Memphis } from './ui/Memphis'

export function App() {
  const { lang, setLang, t } = useI18n()
  const { role, setRole } = useSession()
  const { xp, level, award, toast, dismiss } = useXp()
  const { text, shown } = useContent()
  const name = text('name')
  const path = usePath()
  const [open, setOpen] = useState(false)

  const modules = visibleModules(role, lang, shown)
  const known = MODULES.find((m) => m.path === path)
  const current = modules.find((m) => m.path === path)
  const next = LEVELS[level + 1]
  const from = LEVELS[level].at
  const progress = next ? ((xp - from) / (next.at - from)) * 100 : 100

  useEffect(() => {
    document.title = current && current.path !== '/' ? `${t(current.label)} · ${name}` : name
    if (current?.Page && current.access === 'public') award('visit', current.id)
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
          className={m.Page ? undefined : 'unbuilt'}
          style={{ '--tab': m.color } as React.CSSProperties}
          aria-current={m === current ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          {t(m.short ?? m.label)}
          {!m.Page && <span className="sr"> ({t({ en: 'soon', ru: 'скоро' })})</span>}
        </Link>
      </li>
    ))

  return (
    <div className="shell" style={{ '--tone': current?.color ?? 'var(--yellow)' } as React.CSSProperties}>
      <a className="skip" href="#main">{t({ en: 'Skip to content', ru: 'К содержанию' })}</a>
      <header className={'top' + (open ? ' open' : '')}>
        <div className="mast">
          <div className="brand"><Link to="/">{name}</Link><EditText id="name" /></div>
          <Link to="/levels" className="hud" aria-label={t({ en: `Level ${level + 1}, ${xp} XP`, ru: `Уровень ${level + 1}, ${xp} XP` })}>
            <b>{level + 1}</b>
            <span className="bar"><i style={{ width: progress + '%' }} /></span>
            <span className="mono">{xp} XP</span>
          </Link>
          <div className="tools">
            {CAN_EDIT && (
              <div className="seg" role="group" aria-label={t({ en: 'View the site as', ru: 'Смотреть как' })}>
                <button aria-pressed={role === 'visitor'} onClick={() => setRole('visitor')}>{t({ en: 'Visitor', ru: 'Гость' })}</button>
                <button aria-pressed={role === 'owner'} onClick={() => setRole('owner')}>{t({ en: 'Me', ru: 'Я' })}</button>
              </div>
            )}
            <div className="seg" role="group" aria-label={t({ en: 'Language', ru: 'Язык' })}>
              {LANGS.map((l) => (
                <button key={l} lang={l} aria-pressed={lang === l} aria-label={l === 'en' ? 'English' : 'Русский'} onClick={() => { if (l !== lang) { setLang(l); award('lang') } }}>
                  {l.toUpperCase()}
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
            current.Page ? <current.Page /> : <Soon m={current} />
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
      </div>

      <div className="toasts" role="status">
        {toast && (
          <div key={toast.key} className={'toast ' + toast.kind}>
            {t(toast.text)}
            {toast.undo && <button className="link" onClick={() => { toast.undo!(); dismiss() }}>{t({ en: 'undo', ru: 'вернуть' })}</button>}
          </div>
        )}
      </div>
    </div>
  )
}
