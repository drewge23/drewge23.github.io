import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { Text } from '../ui/bits'
import { INK, MINT, serif, WHITE, YELLOW } from './draw.ts'
import { words } from './words.ts'

/** x is a share of the width, y is in pixels, so a poem survives a narrower screen. */
type Tile = { id: string; word: string; x: number; y: number; tilt: number }
const HIGH = 340, ENOUGH = 5

export default function Magnets({ poems }: { poems: string[] }) {
  const { t, lang } = useI18n()
  const { award, say } = useProgress()
  const [pool, setPool] = useState(() => ({ lang, words: words(lang, poems) }))
  if (pool.lang !== lang) setPool({ lang, words: words(lang, poems) })
  const [tiles, setTiles] = useState<Tile[]>(() => load<Tile[]>('magnets', []))
  /** The box: every word that isn't on the door. */
  const tray = pool.words.filter((w) => !tiles.some((x) => x.word === w))
  const door = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number; word?: string; x: number; y: number } | null>(null)
  const latest = useRef(tiles)
  latest.current = tiles

  useEffect(() => void save('magnets', tiles), [tiles])

  const change = (id: string, to: Partial<Tile>) => setTiles((all) => all.map((x) => (x.id === id ? { ...x, ...to } : x)))
  const drop = (id: string) => setTiles((all) => all.filter((x) => x.id !== id))
  const add = (word: string, x?: number, y?: number) => {
    const n = latest.current.length, id = crypto.randomUUID()
    // words that were just pressed line up in rows
    const wide = door.current!.clientWidth, across = Math.max(2, Math.floor(wide / 130))
    latest.current = [...latest.current, { id, word, x: x ?? (22 + (n % across) * ((wide - 30) / across)) / wide, y: y ?? 24 + (Math.floor(n / across) % 6) * 48, tilt: Math.round(Math.random() * 6 - 3) }]
    setTiles(latest.current)
    return id
  }

  useEffect(() => {
    const move = (e: globalThis.PointerEvent) => {
      const d = drag.current
      if (!d) return
      const r = door.current!.getBoundingClientRect()
      const x = (e.clientX - r.left - d.dx) / r.width, y = e.clientY - r.top - d.dy
      if (d.word) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return
        d.id = add(d.word, x, y)
        d.word = undefined
      } else change(d.id, { x, y })
    }
    const up = () => {
      const d = drag.current
      drag.current = null
      if (!d || d.word) return
      // off the door = back into the box
      const tile = latest.current.find((x) => x.id === d.id)
      if (!tile) return
      if (tile.x < -0.12 || tile.x > 1 || tile.y < -34 || tile.y > HIGH) drop(tile.id)
      else change(tile.id, { x: Math.max(0, Math.min(0.94, tile.x)), y: Math.max(0, Math.min(HIGH - 38, tile.y)) })
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  }, [])

  const grab = (e: PointerEvent<HTMLElement>, tile?: Tile, word?: string) => {
    if (word && e.pointerType !== 'mouse') return // a tap adds it; otherwise the page couldn't be scrolled here
    const r = e.currentTarget.getBoundingClientRect()
    drag.current = { id: tile?.id ?? '', word, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY }
    // the one in the hand goes on top
    if (tile) setTiles((all) => [...all.filter((x) => x.id !== tile.id), tile])
  }
  const keys = (tile: Tile) => (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]
    if (step) change(tile.id, { x: Math.max(0, Math.min(0.94, tile.x + step[0])), y: Math.max(0, Math.min(HIGH - 38, tile.y + step[1])) })
    else if (e.key === 'Delete' || e.key === 'Backspace') drop(tile.id)
    else return
    e.preventDefault()
  }

  const picture = () => {
    const wide = door.current!.clientWidth, sharp = 2, foot = 44
    const el = document.createElement('canvas')
    el.width = wide * sharp
    el.height = (HIGH + foot) * sharp
    const pen = el.getContext('2d')!
    pen.scale(sharp, sharp)
    pen.fillStyle = MINT
    pen.fillRect(0, 0, wide, HIGH + foot)
    pen.font = serif(18, 600)
    pen.textBaseline = 'middle'
    for (const x of tiles) {
      const w = pen.measureText(x.word).width + 24
      pen.save()
      pen.translate(x.x * wide + w / 2, x.y + 19)
      pen.rotate((x.tilt * Math.PI) / 180)
      pen.fillStyle = INK
      pen.fillRect(-w / 2 + 3, -16, w, 38)
      pen.fillStyle = WHITE
      pen.fillRect(-w / 2, -19, w, 38)
      pen.lineWidth = 2
      pen.strokeRect(-w / 2, -19, w, 38)
      pen.fillStyle = INK
      pen.fillText(x.word, -w / 2 + 12, 1)
      pen.restore()
    }
    pen.fillStyle = YELLOW
    pen.fillRect(0, HIGH, wide, foot)
    pen.fillStyle = INK
    pen.fillRect(0, HIGH, wide, 2)
    pen.font = serif(15, 600)
    pen.fillText(location.host, 16, HIGH + foot / 2 + 1)
    el.toBlob((blob) => {
      if (!blob) return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'poem.png'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 5000)
      say({ en: 'Your poem is in your downloads', ru: 'Стихотворение сохранено в загрузки' })
      if (tiles.length >= ENOUGH) award('poem')
    }, 'image/png')
  }
  const clear = () => {
    const before = tiles
    setTiles([])
    say({ en: 'The door is empty', ru: 'Дверца пуста' }, () => setTiles(before))
  }

  return (
    <section className="part magnets" aria-labelledby="magnets-h">
      <div>
        <h2 id="magnets-h"><Text id="magnets.title" /></h2>
        <p><Text id="magnets.lead" area /></p>
      </div>
      <div className="door" ref={door} dir="ltr" role="group" aria-label={t({ en: 'Your poem', ru: 'Твоё стихотворение' })} style={{ height: HIGH }}>
        {tiles.map((x) => (
          <button key={x.id} className="word" style={{ left: `${x.x * 100}%`, top: x.y, rotate: `${x.tilt}deg` }} onPointerDown={(e) => grab(e, x)} onKeyDown={keys(x)}>{x.word}</button>
        ))}
        {!tiles.length && <p>{t({ en: 'Press a word, or drag it here.', ru: 'Нажми на слово или перетащи его сюда.' })}</p>}
      </div>
      <ul className="tray" aria-label={t({ en: 'Words', ru: 'Слова' })}>
        {tray.map((w) => (
          <li key={w}>
            <button className="word" onPointerDown={(e) => grab(e, undefined, w)} onClick={() => tray.includes(w) && add(w)}>{w}</button>
          </li>
        ))}
      </ul>
      <div className="toolbar">
        <button className="btn save" disabled={!tiles.length} onClick={picture}>{t({ en: 'Save as a picture', ru: 'Сохранить картинкой' })}</button>
        <button className="btn" onClick={() => setPool({ lang, words: words(lang, poems) })}>{t({ en: 'Other words', ru: 'Другие слова' })}</button>
        <button className="btn" disabled={!tiles.length} onClick={clear}>{t({ en: 'Clear', ru: 'Убрать всё' })}</button>
      </div>
    </section>
  )
}
