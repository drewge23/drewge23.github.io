import { Component, Suspense, type ReactNode } from 'react'
import { useI18n } from '../core/i18n'

class Guard extends Component<{ children: ReactNode; instead: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() { return this.state.broken ? this.props.instead : this.props.children }
}

/** A place for a game: keeps its height while it loads, and keeps the page alive if it can't. `wait` = something to show meanwhile. */
export function Slot({ children, wait }: { children: ReactNode; wait?: ReactNode }) {
  const { t } = useI18n()
  const sorry = (
    <div className="box soon">
      <p>{t({ en: 'The game didn’t load.', ru: 'Игра не загрузилась.', he: 'המשחק לא נטען.', fr: 'Le jeu ne s’est pas chargé.' })}</p>
      <button className="btn" onClick={() => location.reload()}>{t({ en: 'Reload the page', ru: 'Обновить страницу', he: 'לרענן את העמוד', fr: 'Recharger la page' })}</button>
    </div>
  )
  return <Guard instead={sorry}><Suspense fallback={wait ?? <div className="arcade-gap" />}>{children}</Suspense></Guard>
}
