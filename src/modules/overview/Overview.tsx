import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useSession } from '../../core/session'
import { EditText, Text, Title } from '../../ui/bits'
import { Shelf } from '../books/Shelf'
import { Calendar } from '../calendar/Calendar'
import { Skills } from '../skills/Skills'
import { Portrait } from './Portrait'
import { Reviews } from './Reviews'

export function Overview() {
  return (
    <>
      <div className="hero">
        <div className="hello">
          <Title id="overview.title" fill="var(--pink)" />
          <p className="lead"><Text id="overview.lead" area /></p>
          <Description />
        </div>
        <Portrait />
      </div>
      <Skills />
      <Shelf />
      <Reviews />
      <Calendar />
    </>
  )
}

/** Andrei's own words; visitors see it once there are some. */
function Description() {
  const { t } = useI18n()
  const { role } = useSession()
  const { text } = useContent()
  const words = text('overview.about')
  if (!words && role !== 'owner') return null
  return (
    <div className={'box about-me' + (words ? '' : ' blank')}>
      <p className="prose">
        {words || t({ en: 'Your description goes here. Visitors don’t see this block until you write it.', ru: 'Здесь будет твоё описание. Пока его нет, гости этот блок не видят.' })}
        <EditText id="overview.about" area />
      </p>
    </div>
  )
}
