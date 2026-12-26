import { useState } from 'react'
import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useSession } from '../../core/session'
import { EditText, Pencil, Text, Title } from '../../ui/bits'
import { useEditor } from '../../ui/Editor'
import { Calendar } from '../calendar/Calendar'
import { Skills } from '../skills/Skills'
import { Face } from './Face'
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

function Portrait() {
  const { t } = useI18n()
  const { role } = useSession()
  const { portrait, text, update } = useContent()
  const edit = useEditor()
  const [seed, setSeed] = useState(5)
  const label = t({ en: 'Portrait', ru: 'Портрет' })
  return (
    <figure className="portrait">
      <div className="arch">
        {portrait ? <img src={portrait} alt={`${label}: ${text('name')}`} /> : <Face seed={seed} />}
      </div>
      <figcaption className="plinth">
        {portrait ? <span><Text id="portrait.text" /></span> : (
          <button onClick={() => setSeed(seed + 1)}>{t({ en: 'Shuffle my face', ru: 'Перемешать лицо' })}</button>
        )}
      </figcaption>
      {role === 'owner' && (
        <Pencil
          label={label}
          onClick={() =>
            edit({
              title: { en: 'Portrait', ru: 'Портрет' },
              values: { photo: portrait ?? '' },
              fields: () => [{ key: 'photo', type: 'image', label: { en: 'Photo', ru: 'Фото' } }],
              onSave: (v) => update(() => ({ portrait: v.photo || null })),
              remove: portrait ? { label: { en: 'use the drawn portrait', ru: 'вернуть рисованный портрет' }, run: () => update(() => ({ portrait: null })) } : undefined,
            })
          }
        />
      )}
    </figure>
  )
}
