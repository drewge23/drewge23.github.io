import { useI18n } from '../core/i18n'
import { Arcade } from './Arcade'
import { lost } from './lost.ts'

export default function Lost() {
  const { t } = useI18n()
  return (
    <Arcade
      label={t({ en: 'Knock down the 404', ru: 'Разбей 404', he: 'הפילו את ה־404', fr: 'Démolis le 404' })} height={380} create={lost} hideCursor
      hint={<p>{t({ en: 'Knock down the 404. Move the bar with the mouse, a finger or the arrow keys.', ru: 'Разбей 404. Води планкой: мышью, пальцем или стрелками.', he: 'הפילו את ה־404. הזיזו את הפס בעכבר, באצבע או במקשי החיצים.', fr: 'Démolis le 404. Déplace la barre avec la souris, le doigt ou les flèches.' })}</p>}
      result={() => <p><b>{t({ en: 'No more 404.', ru: 'Больше никаких 404.', he: 'אין יותר 404.', fr: 'Plus de 404.' })}</b><br />{t({ en: 'The page is still missing, though.', ru: 'Страницы, правда, всё равно нет.', he: 'אבל העמוד עדיין חסר.', fr: 'Mais la page manque toujours.' })}</p>}
    />
  )
}
