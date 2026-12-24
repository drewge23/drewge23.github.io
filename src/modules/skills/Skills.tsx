import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Boxed, EditText } from '../../ui/bits'
import { useOwner } from '../../ui/entries'
import { Points } from './Points'

/** "I can help you with" for visitors, "My skills" for Andrei. */
export function Skills() {
  const { t } = useI18n()
  const owner = useOwner()
  const { skills, text } = useContent()
  if (!skills.length && !owner) return null
  const title = owner ? 'skills.title.me' : 'skills.title.visitor'
  return (
    <section className="skills" aria-labelledby="skills-h">
      <header>
        <h2 id="skills-h"><Boxed text={text(title)} fill="var(--mint)" /><EditText id={title} /></h2>
        {owner && (
          <p className="aside">
            {t({ en: 'Visitors see:', ru: 'Гости видят:' })} “{text('skills.title.visitor').replace(/[[\]]/g, '')}”<EditText id="skills.title.visitor" />
          </p>
        )}
      </header>
      <div className="box"><Points /></div>
    </section>
  )
}
