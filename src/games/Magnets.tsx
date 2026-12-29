import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useI18n, type L } from '../core/i18n'
import { useProgress } from '../core/progress'
import { load, save } from '../core/storage'
import { Text } from '../ui/bits'
import { INK, MINT, serif, WHITE, YELLOW } from './draw.ts'
import { KINDS, SIX, starts, STEP, tidy, words, type Kind } from './words.ts'

/** x is a share of the width, y is in pixels, so a poem survives a narrower screen. */
type Tile = { id: string; word: string; x: number; y: number; tilt: number; /** A gap: what can stand here. An empty word = not chosen yet. */ fits?: string[] }
const HIGH = 340, ENOUGH = 5
/** After this many words a new line begins, unless they are put elsewhere by hand. */
const IN_LINE = 4
const LABELS: Record<Kind, L> = {
  things: { en: 'Who or what', ru: 'Кто или что', he: 'מי או מה', fr: 'Qui ou quoi' }, does: { en: 'What it does', ru: 'Что делает', he: 'מה זה עושה', fr: 'Ce que ça fait' }, how: { en: 'What it’s like', ru: 'Какой и как', he: 'איך זה', fr: 'Comment c’est' },
  small: { en: 'Little words', ru: 'Маленькие слова', he: 'מילים קטנות', fr: 'Petits mots' }, poems: { en: 'From my poems', ru: 'Из моих стихов' },
}
const FONT = serif(18, 600)
const HEBREW = /[א-ת]/
let pen: CanvasRenderingContext2D | null = null
const widthOf = ({ word }: { word: string }) => {
  pen ??= document.createElement('canvas').getContext('2d')!
  pen.font = FONT
  return word ? pen.measureText(word).width + 28 : 72
}
const tilt = () => Math.round(Math.random() * 4 - 2)

export default function Magnets({ poems }: { poems: string[] }) {
  const { t, lang } = useI18n()
  const { award, say } = useProgress()
  const [pool, setPool] = useState(() => ({ lang, words: words(lang, poems) }))
  if (pool.lang !== lang) setPool({ lang, words: words(lang, poems) })
  const [tiles, setTiles] = useState<Tile[]>(() => load<Tile[]>('magnets', []))
  /** The box: every word that isn't on the door. */
  const tray = KINDS.map((kind) => ({ kind, words: pool.words[kind].filter((w) => !tiles.some((x) => x.word === w)) })).filter((g) => g.words.length)
  /** The gap being filled. */
  const [gapId, setGapId] = useState<string | null>(null)
  const gap = tiles.find((x) => x.id === gapId && x.fits)
  /** Which six of the words that fit are offered. */
  const [page, setPage] = useState(0)
  useEffect(() => setPage(0), [gapId])
  const six = gap ? gap.fits!.slice(page * SIX, (page + 1) * SIX) : []
  /** Not everybody starts with the same beginning. */
  const turn = useRef(Math.floor(Math.random() * 100))
  const door = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number; word?: string; x: number; y: number } | null>(null)
  const latest = useRef(tiles)
  latest.current = tiles

  useEffect(() => void save('magnets', tiles), [tiles])

  const change = (id: string, to: Partial<Tile>) => setTiles((all) => all.map((x) => (x.id === id ? { ...x, ...to } : x)))
  const drop = (id: string) => setTiles((all) => all.filter((x) => x.id !== id))
  /** Hebrew lines run from the right: such tiles are laid out as in a mirror, and then turned back. */
  const mirror = (all: Tile[]) => all.map((v) => ({ ...v, x: 1 - v.x - widthOf(v) / door.current!.clientWidth }))
  const add = (word: string, x?: number, y?: number) => {
    const id = crypto.randomUUID(), wide = door.current!.clientWidth, back = HEBREW.test(word)
    const all = back ? mirror(latest.current) : latest.current
    let at = { x: x ?? 18 / wide, y: y ?? 22 }
    if (x === undefined && all.length) {
      // a pressed word goes on after the last one
      const low = Math.max(...all.map((v) => v.y)), line = all.filter((v) => low - v.y < STEP * 0.6)
      const end = Math.max(...line.map((v) => v.x * wide + widthOf(v))) + 8
      const fresh = line.length >= IN_LINE || end + widthOf({ word }) > wide - 10
      at = fresh ? { x: 18 / wide, y: Math.min(HIGH - 42, low + STEP) } : { x: end / wide, y: low }
    }
    const tile: Tile = { id, word, ...at, tilt: tilt() }
    latest.current = [...latest.current, back && x === undefined ? mirror([tile])[0] : tile]
    setTiles(latest.current)
    return id
  }

  const isHebrew = (all: Tile[]) => all.some((x) => HEBREW.test(x.word + (x.fits ?? '')))
  /** `all` in reading order from the start of the line, `back` = that start is on the right. */
  const neat = (all: Tile[], back: boolean) => {
    const next = tidy(all, door.current!.clientWidth, widthOf).map((x) => ({ ...x, y: Math.min(HIGH - 42, x.y) }))
    return back ? mirror(next) : next
  }
  /** Lays out a beginning with gaps; the first gap is ready to be filled. */
  const begin = () => {
    const before = tiles, all = starts(lang), lines = all[turn.current++ % all.length]
    const next = neat(lines.flatMap((line, row) => line.map((p, i): Tile => ({ id: crypto.randomUUID(), word: p.word, fits: p.fits, x: i / 100, y: row * 60, tilt: tilt() }))), lang === 'he')
    setTiles(next)
    setGapId(next.find((x) => x.fits)?.id ?? null)
    if (before.length) say({ en: 'A new beginning is on the door', ru: 'На дверце новое начало', he: 'התחלה חדשה על הדלת', fr: 'Un nouveau début est sur la porte' }, () => { setTiles(before); setGapId(null) })
  }
  const fill = (word: string) => {
    const back = isHebrew(tiles)
    const next = neat((back ? mirror(tiles) : tiles).map((x) => (x.id === gap!.id ? { ...x, word } : x)), back)
    setTiles(next)
    setGapId(next.find((x) => x.fits && !x.word)?.id ?? null)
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
    if (tile) {
      setTiles((all) => [...all.filter((x) => x.id !== tile.id), tile])
      setGapId(tile.fits ? tile.id : null)
    }
  }
  const keys = (tile: Tile) => (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]
    if (step) change(tile.id, { x: Math.max(0, Math.min(0.94, tile.x + step[0])), y: Math.max(0, Math.min(HIGH - 38, tile.y + step[1])) })
    else if (e.key === 'Delete' || e.key === 'Backspace') drop(tile.id)
    else if (tile.fits && (e.key === 'Enter' || e.key === ' ')) setGapId(tile.id)
    else return
    e.preventDefault()
  }

  const ready = tiles.filter((x) => x.word)
  const picture = () => {
    const wide = door.current!.clientWidth, sharp = 2, foot = 44
    const el = document.createElement('canvas')
    el.width = wide * sharp
    el.height = (HIGH + foot) * sharp
    const pen = el.getContext('2d')!
    pen.scale(sharp, sharp)
    pen.fillStyle = MINT
    pen.fillRect(0, 0, wide, HIGH + foot)
    pen.font = FONT
    pen.textBaseline = 'middle'
    for (const x of ready) {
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
      say({ en: 'Your poem is in your downloads', ru: 'Стихотворение сохранено в загрузки', he: 'השיר שלכם בתיקיית ההורדות', fr: 'Ton poème est dans tes téléchargements' })
      if (ready.length >= ENOUGH) award('poem')
    }, 'image/png')
  }
  const clear = () => {
    const before = tiles
    setTiles([])
    setGapId(null)
    say({ en: 'The door is empty', ru: 'Дверца пуста', he: 'הדלת ריקה', fr: 'La porte est vide' }, () => setTiles(before))
  }

  return (
    <section className="part magnets" aria-labelledby="magnets-h">
      <div>
        <h2 id="magnets-h"><Text id="magnets.title" /></h2>
        <p><Text id="magnets.lead" area /></p>
      </div>
      <div className="door" ref={door} dir="ltr" role="group" aria-label={t({ en: 'Your poem', ru: 'Твоё стихотворение', he: 'השיר שלכם', fr: 'Ton poème' })} style={{ height: HIGH }}>
        {tiles.map((x) => (
          <button
            key={x.id} className={'word' + (x.fits ? ' slot' : '') + (x.word ? '' : ' free') + (x === gap ? ' now' : '')}
            aria-label={x.word ? undefined : t({ en: 'A gap', ru: 'Пропуск', he: 'רווח', fr: 'Un espace vide' })}
            style={{ left: `${x.x * 100}%`, top: x.y, rotate: `${x.tilt}deg` }} onPointerDown={(e) => grab(e, x)} onKeyDown={keys(x)}
          >{x.word || '…'}</button>
        ))}
        {!tiles.length && (
          <div className="bare">
            <p>{t({ en: 'New to this? Take a beginning and fill in the gaps. Or press any word below.', ru: 'Впервые? Возьми начало и заполни пропуски. Или нажми на любое слово внизу.', he: 'פעם ראשונה? קחו התחלה והשלימו את הרווחים. או לחצו על כל מילה למטה.', fr: 'C’est la première fois ? Prends un début et complète-le. Ou appuie sur un mot ci-dessous.' })}</p>
            <button className="btn save" onClick={begin}>{t({ en: 'Give me a beginning', ru: 'Дай мне начало', he: 'תנו לי התחלה', fr: 'Donne-moi un début' })}</button>
          </div>
        )}
      </div>
      {gap ? (
        <div className="tray" role="group" aria-live="polite" aria-label={t({ en: 'What fits here', ru: 'Что сюда подходит', he: 'מה מתאים כאן', fr: 'Ce qui va ici' })}>
          <div><small>{t({ en: 'What goes here?', ru: 'Что сюда поставить?', he: 'מה יבוא כאן?', fr: 'Que mettre ici ?' })}</small>
            <ul>{six.map((w) => <li key={w}><button className="word" aria-pressed={w === gap.word} onClick={() => fill(w)}>{w}</button></li>)}</ul>
          </div>
        </div>
      ) : (
        <div className="tray" role="group" aria-label={t({ en: 'Words', ru: 'Слова', he: 'מילים', fr: 'Mots' })}>
          {tray.map((g) => (
            <div key={g.kind}><small>{t(LABELS[g.kind])}</small>
              <ul>{g.words.map((w) => <li key={w}><button className="word" onPointerDown={(e) => grab(e, undefined, w)} onClick={() => !latest.current.some((x) => x.word === w) && add(w)}>{w}</button></li>)}</ul>
            </div>
          ))}
        </div>
      )}
      <div className="toolbar">
        <button className="btn save" disabled={!ready.length} onClick={picture}>{t({ en: 'Save as a picture', ru: 'Сохранить картинкой', he: 'לשמור כתמונה', fr: 'Enregistrer en image' })}</button>
        {tiles.length > 0 && <button className="btn" onClick={begin}>{t({ en: 'Another beginning', ru: 'Другое начало', he: 'התחלה אחרת', fr: 'Un autre début' })}</button>}
        <button className="btn" disabled={tiles.length < 2} onClick={() => setTiles(isHebrew(tiles) ? neat(mirror(tiles), true) : neat(tiles, false))}>{t({ en: 'Straighten the lines', ru: 'Выровнять строки', he: 'ליישר את השורות', fr: 'Redresser les lignes' })}</button>
        {gap && gap.fits!.length > SIX && <button className="btn" onClick={() => setPage((n) => ((n + 1) * SIX < gap.fits!.length ? n + 1 : 0))}>{t({ en: 'Other words', ru: 'Другие слова', he: 'מילים אחרות', fr: 'D’autres mots' })}</button>}
        {gap ? <button className="btn" onClick={() => setGapId(null)}>{t({ en: 'All words', ru: 'Все слова', he: 'כל המילים', fr: 'Tous les mots' })}</button>
          : <button className="btn" onClick={() => setPool({ lang, words: words(lang, poems) })}>{t({ en: 'Other words', ru: 'Другие слова', he: 'מילים אחרות', fr: 'D’autres mots' })}</button>}
        <button className="btn" disabled={!tiles.length} onClick={clear}>{t({ en: 'Clear', ru: 'Убрать всё', he: 'לנקות הכול', fr: 'Tout enlever' })}</button>
      </div>
    </section>
  )
}
