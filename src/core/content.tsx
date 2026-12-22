import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import published from 'virtual:content'
import { CONTACTS, TEXTS, type Contact, type Poem, type Review, type TextId } from '../content/site'
import type { CalendarSettings } from '../../tools/busy'
import type { Birthday } from '../modules/birthdays/data'
import { SAMPLES, type Skill } from '../modules/skills/data'
import { useI18n, type L } from './i18n'
import { useSession } from './session'
import { load } from './storage'
import { useXp } from './xp'

export type Content = {
  /** Only the texts that were changed. */
  texts: Partial<Record<TextId, L>>
  contacts: Contact[]
  reviews: Review[]
  skills: Skill[]
  poems: Poem[]
  /** Never published, whatever happens. */
  birthdays: Birthday[]
  /** Meeting hours and booking link; null = no calendar on the site. */
  calendar: CalendarSettings | null
  /** Path of the photo; null = the drawn portrait. */
  portrait: string | null
}
const START: Content = { texts: {}, contacts: CONTACTS, reviews: [], skills: SAMPLES, poems: [], birthdays: [], calendar: null, portrait: null }

const API = '/__me/content'
const headers = { 'x-me': '1', 'content-type': 'application/json' }
type Loaded = { rev: string; doc: Partial<Content> | null }

/** Published site: content is built in. Own computer: read from the files on disk. */
export async function loadContent(): Promise<{ rev: string; content: Content }> {
  if (!import.meta.env.DEV) return { rev: '', content: { ...START, ...published } }
  const { rev, doc }: Loaded = await (await fetch(API, { headers })).json()
  // Before there were files, edits lived in the browser: carry them over once.
  const old = doc ?? { ...load<Partial<Content>>('content', {}), ...(load<Skill[] | null>('skills', null) && { skills: load<Skill[]>('skills', []) }) }
  return { rev, content: { ...START, ...old } }
}

/** What a visitor may see. The published files contain nothing else anyway. */
export const forVisitor = (c: Content): Content => {
  const open = <T extends { visible: string }>(list: T[]) => list.filter((x) => x.visible === 'public')
  return {
    ...c,
    contacts: open(c.contacts).filter((x) => x.url),
    reviews: open(c.reviews),
    skills: open(c.skills).filter((s) => !s.sample),
    poems: open(c.poems),
    birthdays: [],
  }
}

type Ctx = Content & {
  /** Everything the current viewer may see. */
  shown: Content
  /** Current wording in the site language, `{name}` filled in. */
  text: (id: TextId) => string
  raw: (id: TextId) => L
  update: (change: (c: Content) => Partial<Content>) => void
}
const Ctx = createContext<Ctx | null>(null)

export function ContentProvider({ start, children }: { start: { rev: string; content: Content }; children: ReactNode }) {
  const { t } = useI18n()
  const { role } = useSession()
  const { say } = useXp()
  const [content, setContent] = useState(start.content)
  const latest = useRef(start.content)
  const rev = useRef(start.rev)
  const queue = useRef(Promise.resolve())

  const show = useCallback((c: Content) => {
    latest.current = c
    setContent(c)
  }, [])

  const persist = useCallback(async () => {
    try {
      const res = await fetch(API, { method: 'PUT', headers, body: JSON.stringify({ rev: rev.current, doc: latest.current }) })
      const body = await res.json()
      if (res.status === 409) {
        rev.current = body.rev
        show({ ...START, ...body.doc })
        return say({ en: 'Not saved: this was changed in another window. Showing the newer version.', ru: 'Не сохранено: сайт изменили в другом окне. Показываю новую версию.' })
      }
      if (!res.ok) throw new Error(String(res.status))
      rev.current = body.rev
      if (latest.current.portrait?.startsWith('data:')) show({ ...latest.current, portrait: body.portrait })
    } catch {
      say({ en: 'Not saved. Is “npm run dev” still running?', ru: 'Не сохранено. Команда «npm run dev» ещё работает?' })
    }
  }, [say, show])

  const update = useCallback(
    (change: (c: Content) => Partial<Content>) => {
      if (!import.meta.env.DEV) return
      show({ ...latest.current, ...change(latest.current) })
      queue.current = queue.current.then(persist)
    },
    [persist, show],
  )

  const value = useMemo<Ctx>(() => {
    const raw = (id: TextId): L => content.texts[id] ?? TEXTS[id]
    const shown = role === 'owner' ? content : forVisitor(content)
    return { ...shown, shown, raw, text: (id) => t(raw(id)).replaceAll('{name}', t(raw('name'))), update }
  }, [content, role, t, update])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useContent = () => useContext(Ctx)!
