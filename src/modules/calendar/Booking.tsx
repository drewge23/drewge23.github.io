import { useEffect, useState } from 'react'
import { useI18n } from '../../core/i18n'
import { Crop, useWidth, type Area } from './Crop'

/**
 * Measured on Google's booking page (December 2026), in its own pixels. If Google moves things around,
 * these numbers need another look.
 *
 * Google opens its form in the middle of the frame, whatever its height. So the frame is laid out very tall:
 * the form then opens in the empty space far below Google's footer, and the view can move straight there.
 */
const WIDE = 1346
const DAYS = { x: 308, w: 996, y: 148, row: 48, arrows: 126, arrow: 76 }
const FOOTER_END = 740, FORM = 744
/**
 * Phones and touch screens: Google's narrow page. Only the days and the times are shown, from under the month
 * to the last time; `side` hides the thin line around them. The page is laid out so tall that the top of the form
 * opens right over the times, and the frame then grows down to `form`, its end.
 * The line with the visitor's time zone takes one row or two, which moves the times by 24: `top` suits both.
 */
const NARROW = { min: 340, max: 440, side: 12, top: 740, bottom: 1120, form: 1490, height: 2208 }

type Zone = 'back' | 'next' | 'dates' | 'times'

/** Only the free times: no header, footer or month. Google's form replaces them while someone books. */
export function Booking({ url, rows, weeks, narrow }: { url: string; rows: number; weeks: number; narrow: boolean }) {
  const { t, lang } = useI18n()
  const [box, width] = useWidth()
  const [form, setForm] = useState(false)
  /** Which part the mouse is over. A click inside a frame can't be seen from here, so this tells what was clicked. */
  const [zone, setZone] = useState<Zone | null>(null)
  const [week, setWeek] = useState(0)
  const [round, setRound] = useState(0)
  const [touched, setTouched] = useState(false)
  /** Something inside the narrow page was pressed. */
  const [pressed, setPressed] = useState(false)
  const small = narrow || touched

  // On a touch screen nothing tells whether a time or an arrow was pressed. So after the first touch there is a button
  // for the whole form, and it comes by itself with the on-screen keyboard, that is, with the first field.
  useEffect(() => {
    if (!small || form) return
    const inside = () => document.activeElement instanceof HTMLIFrameElement && !!box.current?.contains(document.activeElement)
    const look = setInterval(() => inside() && setPressed(true), 400)
    const screen = window.visualViewport, full = screen?.height ?? 0
    const keyboard = () => { if (inside() && full - screen!.height > 120) setForm(true) }
    screen?.addEventListener('resize', keyboard)
    return () => { clearInterval(look); screen?.removeEventListener('resize', keyboard) }
  }, [box, small, form])

  useEffect(() => {
    if (small) return
    let wait = 0
    const left = () => {
      const frame = document.activeElement
      if (!(frame instanceof HTMLIFrameElement) || !box.current?.contains(frame) || !zone) return
      // The focus moves when the button goes down. Nothing may change here before it is up again, or the click is lost.
      clearTimeout(wait)
      wait = setTimeout(() => {
        if (zone === 'times') return setForm(true)
        if (zone === 'next') setWeek((w) => w + 1)
        if (zone === 'back') setWeek((w) => Math.max(0, w - 1))
        // Take the focus back, to notice the next click.
        frame.blur()
        window.focus()
      }, 400)
    }
    window.addEventListener('blur', left)
    return () => window.removeEventListener('blur', left)
  }, [box, zone, small])

  useEffect(() => {
    if (!form || small) return
    const at = box.current!.getBoundingClientRect().top
    if (at < 70 || at + FORM > innerHeight) box.current!.scrollIntoView({ block: 'start' })
  }, [box, form, small])

  const back = () => {
    setForm(false); setPressed(false); setZone(null); setWeek(0); setRound(round + 1)
    document.getElementById('booking')?.scrollIntoView()
  }

  const more = (rows - 6) * DAYS.row
  let w = WIDE, h = 2 * (FOOTER_END + Math.max(0, more) + 4 * DAYS.row + FORM / 2), show: Area
  if (small) {
    w = Math.max(NARROW.min, Math.min(width + 2 * NARROW.side, NARROW.max))
    h = NARROW.height
    show = { x: NARROW.side, y: NARROW.top, w: w - 2 * NARROW.side, h: (form ? NARROW.form : NARROW.bottom + more) - NARROW.top }
  } else if (form) show = { x: (WIDE - width) / 2, y: (h - FORM) / 2, w: width, h: FORM }
  // Hebrew pages are mirrored, so the side to hide is on the right.
  else show = { x: lang === 'he' ? WIDE - DAYS.x - DAYS.w : DAYS.x, y: DAYS.y, w: DAYS.w, h: DAYS.arrows + 20 + rows * DAYS.row }

  // Clear covers: each one notices the mouse coming in and steps aside for it. White ones hide arrows that lead to empty weeks.
  const cover = (id: Zone, style: React.CSSProperties, shut = false) => (
    <i
      style={{ ...style, background: shut ? 'var(--white)' : undefined, pointerEvents: zone === id && !shut ? 'none' : undefined }}
      onPointerMove={(e) => e.pointerType === 'mouse' && setZone(shut ? null : id)}
      onPointerDown={(e) => e.pointerType !== 'mouse' && setTouched(true)}
    />
  )
  return (
    <div ref={box} className={'booking' + (small ? ' small' : '')} onPointerLeave={() => setZone(null)}>
      {width > 0 && (
        <Crop
          key={`${round} ${small} ${lang}`} src={`${url}&hl=${lang}`} title={t({ en: 'Booking page', ru: 'Страница записи', he: 'עמוד קביעת הפגישות', fr: 'Page de réservation' })} width={w} height={h} show={show}
          waiting={<><i /><i /><i /><p>{t({ en: 'Loading free times', ru: 'Загружаю свободное время', he: 'הזמנים הפנויים בטעינה', fr: 'Chargement des créneaux libres' })}</p></>}
          behind={form && <p>{t({ en: 'No time was picked. Go back and press one of the free times.', ru: 'Время не выбрано. Вернись и нажми на свободное время.', he: 'לא נבחרה שעה. חזרו ולחצו על אחת השעות הפנויות.', fr: 'Aucun créneau choisi. Reviens en arrière et clique sur un créneau libre.' })}</p>}
        >
          {(scale) => {
            if (small || form) return null
            const [head, side] = [DAYS.arrows * scale, DAYS.arrow * scale]
            return (
              <>
                {/* Google's heading: in French it is long enough to stick out from the hidden side. */}
                <i style={{ top: 0, height: 50 * scale, insetInlineStart: -2, width: '30%', background: 'var(--white)', pointerEvents: 'none' }} />
                {cover('dates', { top: 0, height: head, insetInline: side })}
                {cover('back', { top: 60 * scale, height: head - 60 * scale, insetInlineStart: 0, width: side * 0.86 }, week === 0)}
                {cover('next', { top: 60 * scale, height: head - 60 * scale, insetInlineEnd: 0, width: side * 0.7 }, week >= weeks - 1)}
                {cover('times', { top: head, bottom: 0, insetInline: 0 })}
              </>
            )
          }}
        </Crop>
      )}
      {form && !small && (
        <button className="btn frame-back" onClick={back}>
          <span className="arrow">←</span> {t({ en: 'Back', ru: 'Назад', he: 'חזרה', fr: 'Retour' })}
        </button>
      )}
      {small && (form || pressed) && (
        <div className="whole-form">
          {form
            ? <button className="btn" onClick={back}><span className="arrow">←</span> {t({ en: 'Back to the times', ru: 'Назад к выбору времени', he: 'חזרה לבחירת שעה', fr: 'Retour aux horaires' })}</button>
            : <><span>{t({ en: 'Picked a time?', ru: 'Время выбрано?', he: 'בחרתם שעה?', fr: 'Horaire choisi ?' })}</span> <button className="btn save" onClick={() => setForm(true)}>{t({ en: 'Show the whole form', ru: 'Показать всю форму', he: 'להציג את כל הטופס', fr: 'Voir tout le formulaire' })}</button></>}
        </div>
      )}
    </div>
  )
}
