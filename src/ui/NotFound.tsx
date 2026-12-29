import { lazy } from 'react'
import { useI18n } from '../core/i18n'
import { Link } from '../core/router'
import { Slot } from '../games/Slot'
import { Text, Title } from './bits'

const Lost = lazy(() => import('../games/LostGame'))

/** Any address without a page, and private tabs when a visitor opens them. */
export function NotFound() {
  const { t } = useI18n()
  return (
    <div className="lost">
      <div className="page-head">
        <Title id="lost.title" fill="var(--pink)" />
        <p className="lead"><Text id="lost.text" area /></p>
        <Link to="/" className="btn">{t({ en: 'Go to the overview', ru: 'На главную', he: 'לעמוד הראשי', fr: 'Aller à l’accueil' })}</Link>
      </div>
      <Slot><Lost /></Slot>
    </div>
  )
}
