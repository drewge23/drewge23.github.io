import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useI18n } from '../core/i18n'

/** What a canvas game has to know. Sizes are in CSS pixels, time in seconds. */
export type Play = {
  step: (dt: number) => void
  draw: (pen: CanvasRenderingContext2D, w: number, h: number) => void
  /** Returns true for keys the game uses, so the page doesn't scroll. */
  press?: (key: string, down: boolean) => boolean
  point?: (x: number, y: number) => void
  readonly over: boolean
}
type Status = 'ready' | 'on' | 'paused' | 'over'
const TICK = 1 / 120

/**
 * The frame around a canvas game: nothing moves until "Start", and it waits by itself
 * when the visitor clicks elsewhere, switches tabs or scrolls it out of sight.
 */
export function Arcade<P extends Play>({ label, height, create, hint, result, onOver, pad, hideCursor }: {
  label: string
  height: number
  /** Makes a fresh game for this width. Keep the function the same between renders. */
  create: (w: number, h: number) => P
  hint: ReactNode
  result: (p: P) => ReactNode
  onOver?: (p: P) => void
  /** Buttons for touch screens: the key each one stands for, and its sign. */
  pad?: { key: string; sign: string; label: string }[]
  hideCursor?: boolean
}) {
  const { t } = useI18n()
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef<P | null>(null)
  const [status, setStatus] = useState<Status>('ready')
  const over = useRef(onOver)
  over.current = onOver

  const paint = useCallback(() => {
    const el = canvas.current
    if (!el) return // the fonts may arrive after the visitor has left
    const pen = el.getContext('2d')!
    pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    pen.clearRect(0, 0, el.clientWidth, height)
    pen.lineJoin = pen.lineCap = 'round'
    game.current?.draw(pen, el.clientWidth, height)
  }, [height])

  // A new size needs a new game; a running one is started over rather than squeezed.
  useEffect(() => {
    const el = canvas.current!
    let width = 0
    const fit = () => {
      if (el.clientWidth === width || !el.clientWidth) return
      width = el.clientWidth
      el.width = width * devicePixelRatio
      el.height = height * devicePixelRatio
      game.current = create(width, height)
      setStatus('ready')
      paint()
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    void document.fonts.ready.then(paint)
    return () => watch.disconnect()
  }, [create, height, paint])

  useEffect(() => {
    if (status !== 'on') return paint()
    let frame = 0, last = performance.now(), owed = 0
    const loop = (now: number) => {
      owed += Math.min(0.05, (now - last) / 1000)
      last = now
      const g = game.current!
      for (; owed >= TICK && !g.over; owed -= TICK) g.step(TICK)
      paint()
      if (g.over) {
        setStatus('over')
        return over.current?.(g)
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    const wait = () => setStatus('paused')
    const hide = () => document.hidden && wait()
    const watch = new IntersectionObserver(([e]) => !e.isIntersecting && wait())
    watch.observe(canvas.current!)
    // Safari doesn't focus buttons, so losing the focus alone doesn't mean the visitor has left
    const outside = (e: globalThis.PointerEvent) => !box.current!.contains(e.target as Node) && wait()
    addEventListener('blur', wait)
    addEventListener('pointerdown', outside)
    document.addEventListener('visibilitychange', hide)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      removeEventListener('blur', wait)
      removeEventListener('pointerdown', outside)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [status, paint])

  const begin = () => {
    if (status !== 'paused') game.current = create(canvas.current!.clientWidth, height)
    canvas.current!.focus({ preventScroll: true })
    setStatus('on')
  }
  const key = (down: boolean) => (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || status !== 'on') return
    if (down && e.key === 'Escape') return setStatus('paused')
    if (game.current?.press?.(e.code, down)) e.preventDefault()
  }
  const point = (e: PointerEvent) => {
    if (status !== 'on' || !game.current?.point) return
    const r = canvas.current!.getBoundingClientRect()
    game.current.point(e.clientX - r.left, e.clientY - r.top)
  }

  return (
    <div
      ref={box} className={'arcade ' + status} role="group" aria-label={label}
      onKeyDown={key(true)} onKeyUp={key(false)}
      onBlur={(e) => { if (status === 'on' && e.relatedTarget && !box.current!.contains(e.relatedTarget as Node)) setStatus('paused') }}
    >
      <div className="screen">
        <canvas
          ref={canvas} tabIndex={-1} aria-hidden="true" style={{ height }}
          className={hideCursor && status === 'on' ? 'no-cursor' : undefined}
          onPointerMove={point} onPointerDown={point}
        />
        {status !== 'on' && (
          <div className="cover">
            <div role="status">{status === 'over' ? result(game.current!) : status === 'ready' ? hint : t({ en: 'Paused', ru: 'Пауза', he: 'הפסקה', fr: 'Pause' })}</div>
            <button className="btn save" onClick={begin}>
              {status === 'over' ? t({ en: 'Once more', ru: 'Ещё раз', he: 'עוד פעם', fr: 'Encore une fois' }) : status === 'paused' ? t({ en: 'Go on', ru: 'Дальше', he: 'להמשיך', fr: 'Continuer' }) : t({ en: 'Start', ru: 'Начать', he: 'להתחיל', fr: 'Commencer' })}
            </button>
          </div>
        )}
      </div>
      {pad && (
        <div className="pad" dir="ltr">
          {pad.map((b) => {
            const hold = (down: boolean) => (e: PointerEvent<HTMLButtonElement>) => {
              if (down) e.currentTarget.setPointerCapture(e.pointerId)
              game.current?.press?.(b.key, down)
            }
            return (
              <button key={b.key} className="btn" aria-label={b.label} disabled={status !== 'on'}
                onPointerDown={hold(true)} onPointerUp={hold(false)} onPointerCancel={hold(false)} onContextMenu={(e) => e.preventDefault()}>
                {b.sign}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
