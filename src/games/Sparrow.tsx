import { useEffect, useRef, useState } from 'react'
import { calm } from '../core/burst'
import { useI18n } from '../core/i18n'
import { useProgress } from '../core/progress'
import { usePath } from '../core/router'
import { load, save } from '../core/storage'

/** Fed this often, it stops being afraid. */
const FRIENDS = 5
/** Close and fast enough to scare it: pixels, and pixels per millisecond. */
const NEAR = 120, FAST = 0.75
/** It comes after this long without a sign of the visitor, and leaves this long after they got busy again. Milliseconds. */
const QUIET = 25_000, BUSTLE = 5_000
/** Called from the terminal, it stays at least this long. */
const VISIT = 20_000
const CALL = 'me-sparrow'
let onStage = false

/** Calls the sparrow at once, or sends it away for good if it is here. true = it is coming. */
export function callSparrow() {
  const comes = !onStage
  save('sparrow', comes)
  dispatchEvent(new Event(CALL))
  return comes
}

type Spot = { el: Element; share: number }
/** Edges with text right above their beginning: it keeps to the other half, so as not to stand on the words. */
const HALF = '.playfield, .screen, .door'
const EDGES = `.box, .boxed, .plinth, .pile li:first-child .spine, ${HALF}`
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Visits while the page is quiet, and sits on the edges of headings and boxes. Nothing runs between its moves, so it costs next to nothing. */
export function Sparrow() {
  const { t } = useI18n()
  const { award, count } = useProgress()
  const path = usePath()
  const [here, setHere] = useState(() => load('sparrow', true))
  /** How often it was called; the last call still has to be answered while `called` is true. */
  const [calls, setCalls] = useState(0)
  const called = useRef(false)
  const spot = useRef<HTMLDivElement>(null)
  const bird = useRef<HTMLButtonElement>(null)
  const feed = useRef<() => Promise<boolean>>(async () => false)
  const fed = count('feed')
  const friend = useRef(false)
  friend.current = fed >= FRIENDS

  useEffect(() => {
    const change = () => {
      const comes = load('sparrow', true)
      setHere(comes)
      if (!comes) return
      called.current = true
      setCalls((n) => n + 1)
    }
    addEventListener(CALL, change)
    return () => removeEventListener(CALL, change)
  }, [])

  useEffect(() => {
    if (!here) return
    const box = spot.current!, me = bird.current!, stage = box.parentElement!
    let gone = false, busy = false, perch: Spot | null = null
    let at = { x: 0, y: 0 }
    let mouse = { x: -999, y: -999, time: 0 }, seenAt = performance.now()
    /** When the visitor last did something, and when that busy spell began. */
    let last = performance.now(), began = last, stays = 0

    const put = (x: number, y: number) => { at = { x, y }; box.style.transform = `translate(${x}px, ${y}px)` }
    const look = (dx: number) => { if (dx) me.style.setProperty('--face', dx > 0 ? '1' : '-1') }
    /** The edge it stands on, in window coordinates. Of a heading only the words count, not the empty rest of the line. */
    const edge = (el: Element) => {
      if (el.matches(EDGES)) return el.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(el)
      const r = range.getBoundingClientRect(), drop = parseFloat(getComputedStyle(el).fontSize) * 0.2
      return new DOMRect(r.x, r.y + drop, r.width, r.height)
    }
    const place = ({ el, share }: Spot) => {
      const r = edge(el), s = stage.getBoundingClientRect()
      return { x: r.left + 16 + (r.width - 32) * share - s.left, y: r.top - s.top }
    }
    /** Room for it between the tabs and the bottom of the window. */
    const fits = (el: Element) => {
      const r = edge(el)
      return el.isConnected && r.width > 44 && r.top > 130 && r.top < innerHeight - 40 && r.left >= 0 && r.right <= innerWidth + 1
    }
    const perches = () =>
      [...stage.querySelectorAll(`main :is(h2, .boxed, ${EDGES})`)]
        .filter((el) => fits(el) && !el.closest('dialog') && !(el.closest('.arcade.on')))
    const asleep = () => document.hidden || !!document.querySelector('.arcade.on, dialog[open]')

    const fly = async (to: { x: number; y: number }) => {
      const from = at, far = Math.hypot(to.x - from.x, to.y - from.y)
      look(to.x - from.x)
      put(to.x, to.y)
      if (calm.matches || far < 2) return
      me.classList.add('fly')
      const top = Math.min(90, 30 + far * 0.18), steps = 14
      const frames = Array.from({ length: steps + 1 }, (_, i) => {
        const u = i / steps, e = u * u * (3 - 2 * u)
        return { transform: `translate(${from.x + (to.x - from.x) * e}px, ${from.y + (to.y - from.y) * e - Math.sin(u * Math.PI) * top}px)` }
      })
      await box.animate(frames, { duration: 420 + Math.min(900, far * 1.3) }).finished.catch(() => {})
      me.classList.remove('fly')
    }
    const hop = async (dx: number) => {
      look(dx)
      if (calm.matches) return
      const from = at
      put(from.x + dx, from.y)
      await box.animate([
        { transform: `translate(${from.x}px, ${from.y}px)` },
        { transform: `translate(${from.x + dx / 2}px, ${from.y - 9}px)` },
        { transform: `translate(${from.x + dx}px, ${from.y}px)` },
      ], { duration: 190, easing: 'ease-in-out' }).finished.catch(() => {})
    }
    /** Moves along the edge it stands on, at most `most` hops. Afterwards `share` says where it got to. */
    const walk = async (share: number, most: number) => {
      if (!perch) return
      const goal = Math.max(perch.el.matches(HALF) ? 0.6 : 0, Math.min(1, share)), r = edge(perch.el), wide = Math.max(1, r.width - 32)
      for (let n = 0; n < most && !gone && perch; n++) {
        const left: number = (goal - perch.share) * wide
        if (Math.abs(left) < 6) break
        const dx: number = Math.sign(left) * Math.min(17, Math.abs(left))
        perch = { ...perch, share: perch.share + dx / wide }
        await hop(dx)
        await wait(70)
      }
    }
    const distance = (el: Element, share: number) => {
      const r = edge(el)
      return Math.hypot(r.left + 16 + (r.width - 32) * share - mouse.x, r.top - 16 - mouse.y)
    }
    const flyOut = async () => {
      const s = stage.getBoundingClientRect()
      busy = true
      perch = null
      onStage = false
      await fly({ x: at.x < s.width / 2 ? -60 : s.width + 60, y: at.y - 120 })
      box.style.visibility = 'hidden'
      last = began = performance.now()
      busy = false
    }
    /** Off to another edge; `scared` = far from the pointer. With nowhere to go it leaves the window. */
    const move = async (scared: boolean) => {
      const options = perches().filter((el) => el !== perch?.el)
        .map((el): Spot => ({ el, share: (el.matches(HALF) ? 0.6 : 0.1) + Math.random() * (el.matches(HALF) ? 0.35 : 0.8) }))
        .filter((p) => !scared || distance(p.el, p.share) > 230)
      const next = options[Math.floor(Math.random() * options.length)]
      if (!next) return onStage ? flyOut() : undefined
      busy = true
      if (!onStage) {
        const s = stage.getBoundingClientRect()
        put(Math.random() < 0.5 ? -50 : s.width + 50, 130 - s.top)
        box.style.visibility = ''
        onStage = true
      }
      perch = next
      await fly(place(next))
      seenAt = performance.now()
      busy = false
    }

    // It comes when all is quiet. The page moves under it: it stays on its edge, and leaves when the edge is gone.
    const check = () => {
      if (busy || asleep()) return
      const now = performance.now()
      if (!perch) {
        if (!called.current && now - last < QUIET) return
        if (called.current) stays = now + VISIT
        called.current = false
        return void move(false)
      }
      if (!perch.el.isConnected) return void flyOut()
      const working = now - last < 1500 && last - began > BUSTLE && distance(perch.el, perch.share) > 260
      if (working && now > stays) return void flyOut()
      const r = edge(perch.el), p = place(perch)
      if (Math.hypot(p.x - at.x, p.y - at.y) > 1) put(p.x, p.y)
      if (r.top > 60 && r.top < innerHeight) seenAt = now
      else if (now - seenAt > 1500) void flyOut()
    }
    /** Once in a while: a look around, a hop, a step towards a pointer that keeps still, rarely another edge. */
    const live = async () => {
      if (busy || !perch || asleep() || calm.matches) return
      const quiet = performance.now() - mouse.time > 1800, near = distance(perch.el, perch.share)
      busy = true
      if (quiet && near < 520 && near > 50) {
        const r = edge(perch.el)
        await walk((mouse.x - r.left - 16) / Math.max(1, r.width - 32), 4)
      } else if (Math.random() < 0.45) await walk(perch.share + (Math.random() - 0.5) * 0.3, 3)
      else if (Math.random() < 0.7) me.style.setProperty('--face', me.style.getPropertyValue('--face') === '1' ? '-1' : '1')
      else { busy = false; return void move(false) }
      busy = false
    }
    const stir = () => {
      const now = performance.now()
      if (now - last > 1500) began = now
      last = now
    }
    /** Scrolling, typing or a press elsewhere: the visitor is back at work. Keys that lead to the sparrow don't count. */
    const work = (e: Event) => {
      stir()
      if (e instanceof KeyboardEvent && ['Tab', 'Shift', 'Enter', ' '].includes(e.key)) return
      if (e.type === 'pointerdown' && box.contains(e.target as Node)) return
      if (perch && !busy && last > stays) void flyOut()
    }
    const pass = (e: PointerEvent) => {
      stir()
      if (e.pointerType !== 'mouse') return
      const time = performance.now(), pace = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) / Math.max(1, time - mouse.time)
      const known = time - mouse.time < 250
      mouse = { x: e.clientX, y: e.clientY, time }
      if (known && pace > FAST && !busy && perch && !friend.current && !asleep() && distance(perch.el, perch.share) < NEAR) void move(true)
    }
    feed.current = async () => {
      if (busy || !perch) return false
      busy = true
      const side = me.style.getPropertyValue('--face') === '-1' ? -1 : 1
      const crumbs = [0, 1, 2].map((i) => {
        const el = document.createElement('b')
        el.style.left = `${side * (15 + i * 7)}px`
        box.append(el)
        return el
      })
      for (const c of crumbs) {
        if (gone) break
        me.classList.add('peck')
        await wait(230)
        c.remove()
        me.classList.remove('peck')
        await wait(150)
      }
      crumbs.forEach((c) => c.remove())
      if (!gone && !calm.matches) {
        const heart = document.createElement('i')
        box.append(heart)
        setTimeout(() => heart.remove(), 1100)
      }
      busy = false
      return !gone
    }

    box.style.visibility = 'hidden'
    put(-60, 120)
    const checks = setInterval(check, 400), lives = setInterval(() => void live(), 3800)
    const WORK = ['scroll', 'wheel', 'keydown', 'pointerdown'] as const
    addEventListener('pointermove', pass)
    document.addEventListener('visibilitychange', stir)
    for (const w of WORK) addEventListener(w, work, { passive: true })
    return () => {
      gone = true
      onStage = false
      clearInterval(checks)
      clearInterval(lives)
      removeEventListener('pointermove', pass)
      document.removeEventListener('visibilitychange', stir)
      for (const w of WORK) removeEventListener(w, work)
    }
  }, [here, calls])

  if (!here) return null
  return (
    <div className="sparrow" ref={spot} data-page={path}>
      <button
        ref={bird} aria-label={t({ en: 'Feed the sparrow', ru: 'Покормить воробья', he: 'להאכיל את הדרור', fr: 'Nourrir le moineau' })}
        onClick={async () => { if (await feed.current() && fed < FRIENDS) award('feed', String(fed + 1)) }}
      >
        <svg viewBox="0 0 46 42" aria-hidden="true">
          <g stroke="#111" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
            <path className="legs" d="M20 33v7M26 33v7M17 40h6M23 40h6" fill="none" />
            <g className="body">
              <path d="M10 25L1 19l2 9 9 4z" fill="#7a4e2d" />
              <path d="M8 24c0-9 7-13 14-13l8 0c5 3 6 8 5 13-1 7-6 10-13 10S8 31 8 24z" fill="#e9d3b4" />
              <g className="head">
                <path d="M21 14a10 9.500 0 0120 0c0 5-4 9-10 9s-10-4-10-9z" fill="#fff" />
                <path d="M21 14C21 1 41 1 41 13c-5-2-13-3-20 1z" fill="#7a4e2d" />
                <path d="M31 23c5-1 8-3 9-6-3-1-7-1-9 1z" fill="#111" />
                <path d="M40 12l6 3-6 3z" fill="#ffd23f" />
                <circle cx="34" cy="13" r="1.500" fill="#111" />
              </g>
              <path className="wing" d="M10 23c4-6 12-7 16-3-1 7-9 11-16 9z" fill="#b57b49" />
            </g>
          </g>
        </svg>
      </button>
    </div>
  )
}
