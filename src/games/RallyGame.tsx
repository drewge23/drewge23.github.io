import { useState } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { Arcade } from './Arcade'
import { rally } from './rally.ts'

export const GOAL = 10

export default function Rally() {
  const { t } = useI18n()
  const { award } = useProgress()
  const [best, setBest] = useState(() => load('rally', 0))
  return (
    <Arcade
      label={t({ en: 'Badminton', ru: 'Бадминтон', he: 'בדמינטון', fr: 'Badminton' })} height={320} create={rally} hideCursor
      hint={<p>{t({ en: 'Move the racket with the mouse, a finger or the arrow keys. Keep the shuttlecock in the air.', ru: 'Води ракеткой: мышью, пальцем или стрелками. Не дай волану упасть.', he: 'הזיזו את המחבט עם העכבר, האצבע או מקשי החיצים. אל תתנו לנוצית ליפול.', fr: 'Déplace la raquette avec la souris, le doigt ou les flèches. Garde le volant en l’air.' })}</p>}
      onOver={(g) => {
        if (g.hits > best) { setBest(g.hits); save('rally', g.hits) }
        if (g.hits >= GOAL) award('rally')
      }}
      result={(g) => <p><b>{t({ en: `Your hits: ${g.hits}`, ru: `Твоих ударов: ${g.hits}`, he: `חבטות: ${g.hits}`, fr: `Tes frappes : ${g.hits}` })}</b><br />{t({ en: `Your best: ${Math.max(best, g.hits)}`, ru: `Твой рекорд: ${Math.max(best, g.hits)}`, he: `השיא שלכם: ${Math.max(best, g.hits)}`, fr: `Ton record : ${Math.max(best, g.hits)}` })}</p>}
    />
  )
}
