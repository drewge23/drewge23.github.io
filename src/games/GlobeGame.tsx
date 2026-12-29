import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import type { Photo } from '../content/site'
import { calm } from '../core/burst'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { Adder, Gallery } from '../modules/photos/Photos'
import { outside, useOwner } from '../ui/entries'
import { flagOf, flagsIn, PLACES } from './earth.ts'
import { bubble, drawGlobe, pin, type View } from './globe.ts'

/** Something with flags in its text. */
export type Trip = { id: string; title: string; place: string; text: string; url: string | null; years: string }

const plain = (s: string) => s.replace(/\s*[\u{1F1E6}-\u{1F1FF}]{2}/gu, '').trim()

export default function Globe({ trips, photos }: { trips: Trip[]; photos: Photo[] }) {
  const { t, lang } = useI18n()
  const { award } = useProgress()
  const owner = useOwner()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [opened, setOpened] = useState<Set<string>>(new Set())

  const flags = (x: Trip) => flagsIn(`${x.title} ${x.place}`).filter((c) => PLACES[c])
  const captions = (p: Photo) => [...(p.country ? [p.country] : []), ...flagsIn(`${p.caption.en} ${p.caption.ru} ${p.caption.he ?? ''} ${p.caption.fr ?? ''}`)].filter((c) => PLACES[c])
  const key = JSON.stringify([trips.map(flags), photos.map(captions)])
  const { codes, routes, things } = useMemo(() => {
    const [a, b] = JSON.parse(key) as string[][][]
    const things: Record<string, number> = {}
    for (const one of [...a, ...b]) for (const c of new Set(one)) things[c] = (things[c] ?? 0) + 1
    return { codes: Object.keys(things), routes: a.filter((r) => r.length > 1), things }
  }, [key])

  /** What the drawing loop reads; React only hears about it when a country is opened. */
  const now = useRef({ view: { lon: 95, lat: 18 } as View, goal: null as View | null, push: 0, hand: null as null | { x: number; y: number; far: number }, free: !calm.matches })
  const look = useRef({ codes, routes, picked, opened, things })
  look.current = { codes, routes, picked, opened, things }

  useEffect(() => {
    const around = canvas.current!.parentElement!
    const fit = () => setSize(Math.min(around.clientWidth, 460))
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(around)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (!size) return
    const el = canvas.current!, pen = el.getContext('2d')!
    el.width = el.height = size * devicePixelRatio // this also forgets the scale, so it is set after
    pen.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    pen.lineJoin = pen.lineCap = 'round'
    let frame = 0, last = performance.now(), seen = true, before = ''
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (time - last) / 1000), n = now.current
      last = time
      if (!seen) return
      if (n.goal) {
        const d = ((n.goal.lon - n.view.lon + 540) % 360) - 180, pace = calm.matches ? 1 : 1 - Math.exp(-dt * 6)
        n.view = { lon: n.view.lon + d * pace, lat: n.view.lat + (n.goal.lat - n.view.lat) * pace }
        if (Math.abs(d) < 0.1) n.goal = null
      } else if (!n.hand) {
        n.view.lon += (n.free ? 7 : 0) * dt + n.push * dt
        n.push *= Math.exp(-dt * 2.4)
      }
      const l = look.current, state = JSON.stringify([n.view.lon.toFixed(2), n.view.lat.toFixed(2), l.picked, l.opened.size, l.things])
      if (state === before) return
      before = state
      drawGlobe(pen, size, n.view, l.codes, l.routes, l.picked, l.opened, l.things)
    }
    frame = requestAnimationFrame(loop)
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
    watch.observe(el)
    void document.fonts.ready.then(() => { before = '' })
    return () => { cancelAnimationFrame(frame); watch.disconnect() }
  }, [size])

  const open = (code: string) => {
    const [lon, lat] = PLACES[code]
    Object.assign(now.current, { goal: { lon, lat: Math.max(-35, Math.min(45, lat)) }, free: false, push: 0 })
    setPicked(code)
    const next = new Set(opened).add(code)
    setOpened(next)
    if (codes.length && codes.every((c) => next.has(c))) award('globe')
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    Object.assign(now.current, { hand: { x: e.clientX, y: e.clientY, far: 0 }, goal: null, free: false, push: 0 })
  }
  const move = (e: PointerEvent) => {
    const n = now.current
    if (!n.hand) return
    const dx = e.clientX - n.hand.x, dy = e.clientY - n.hand.y, turn = 57.3 / (size * 0.39)
    n.view = { lon: n.view.lon - dx * turn, lat: Math.max(-70, Math.min(70, n.view.lat + dy * turn)) }
    n.push = Math.max(-160, Math.min(160, -dx * turn * 40))
    n.hand = { x: e.clientX, y: e.clientY, far: n.hand.far + Math.hypot(dx, dy) }
  }
  const up = (e: PointerEvent) => {
    const n = now.current, tap = n.hand && n.hand.far < 6
    n.hand = null
    if (!tap) return
    const r = canvas.current!.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
    const near = codes.map((code) => ({ code, ...pin(code, n.view, size) })).filter((p) => p.z > 0.02)
      .map((p) => ({ ...p, d: Math.min(Math.hypot(p.x - x, p.y - y), Math.hypot(p.foot.x - x, p.foot.y - y)) })).sort((a, b) => a.d - b.d)[0]
    if (near && near.d < bubble(things[near.code], near.code === picked) + 11) open(near.code)
  }

  const names = useMemo(() => new Intl.DisplayNames([lang], { type: 'region', style: 'short' }), [lang])
  const every = useMemo(() => Object.keys(PLACES).map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) => a.name.localeCompare(b.name, lang)), [names, lang])
  const pictures = photos.filter((p) => picked && captions(p).includes(picked))
  return (
    <div className="globe">
      <div className="ball"><canvas ref={canvas} aria-hidden="true" style={{ width: size, height: size }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { now.current.hand = null }} /></div>
      <div className="lands">
        <ul className="flags" aria-label={t({ en: 'Countries', ru: 'Страны', he: 'מדינות', fr: 'Pays' })}>
          {codes.map((c) => (
            <li key={c}><button aria-pressed={c === picked} onClick={() => open(c)}><span aria-hidden="true">{flagOf(c)}</span> {names.of(c)}</button></li>
          ))}
        </ul>
        <div className="land" aria-live="polite">
          {picked ? (
            <>
              <h3 className="name">{names.of(picked)}</h3>
              {trips.filter((x) => flags(x).includes(picked)).map((x) => (
                <div key={x.id}>
                  <p>{x.years && <b>{x.years} </b>}{x.url ? <a href={x.url} {...outside}>{plain(x.title)}</a> : plain(x.title)}{plain(x.place) && ', ' + plain(x.place)}</p>
                  {x.text && <p className="prose">{x.text}</p>}
                </div>
              ))}
              {pictures.length > 0 && <Gallery items={pictures} all={pictures} />}
            </>
          ) : <p>{t({ en: 'Turn the globe and press a flag.', ru: 'Покрути глобус и нажми на флажок.', he: 'סובבו את הגלובוס ולחצו על דגל.', fr: 'Fais tourner le globe et appuie sur un drapeau.' })}</p>}
        </div>
        {owner && (
          <div className="abroad">
            <label htmlFor="abroad">{t({ en: 'Add pictures from', ru: 'Добавить фото из страны' })}</label>
            <select id="abroad" value={picked ?? ''} onChange={(e) => open(e.target.value)}>
              <option value="" disabled>{t({ en: 'Choose a country', ru: 'Выбери страну' })}</option>
              {every.map((c) => <option key={c.code} value={c.code}>{flagOf(c.code)} {c.name}</option>)}
            </select>
            {picked && <Adder country={picked} />}
          </div>
        )}
      </div>
    </div>
  )
}
