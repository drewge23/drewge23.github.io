import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import published from 'virtual:content'
import {
  CONTACTS, TEXTS,
  type Book, type Contact, type Entry, type Exercise, type Meeting, type Method, type Photo, type Poem, type Point,
  type Project, type Review, type Story, type TextId,
} from '../content/site'
import type { MyCalendar } from '../modules/calendar/google'
import type { Birthday } from '../modules/birthdays/data'
import { useI18n, type L } from './i18n'
import { moved } from './order.ts'
import { useSession } from './session'
import { useProgress } from './progress'

export type Content = {
  /** Only the texts that were changed. */
  texts: Partial<Record<TextId, L>>
  contacts: Contact[]
  reviews: Review[]
  skills: Point[]
  poems: Poem[]
  meetings: Meeting[]
  exercises: Exercise[]
  records: Story[]
  education: Story[]
  work: Story[]
  other: Story[]
  books: Book[]
  volunteering: Story[]
  photos: Photo[]
  /** Never published, whatever happens. */
  methods: Method[]
  birthdays: Birthday[]
  projects: Project[]
  /** Google booking page for visitors. */
  booking: string | null
  /** The most free times one day can have there; sets the height of the frame. */
  bookingRows: number
  /** How many weeks from today visitors can leaf through; later ones are empty. */
  bookingWeeks: number
  /** Andrei's own Google Calendar. Its ID is an email address, so it is never published. */
  myCalendar: MyCalendar | null
  /** Path of the photo; null = the drawn portrait. */
  portrait: string | null
}
const START: Content = {
  texts: {}, contacts: CONTACTS, reviews: [], skills: [], poems: [],
  meetings: [], methods: [], exercises: [], records: [], education: [], work: [], other: [], books: [], volunteering: [],
  birthdays: [], photos: [], projects: [],
  booking: null, bookingRows: 6, bookingWeeks: 2, myCalendar: null, portrait: null,
}

const API = '/__me/content'
const headers = { 'x-me': '1', 'content-type': 'application/json' }
type Loaded = { rev: string; doc: Partial<Content> | null }

/** Published site: content is built in. Own computer: read from the files on disk. */
export async function loadContent(): Promise<{ rev: string; content: Content }> {
  if (!import.meta.env.DEV) return { rev: '', content: { ...START, ...published } }
  const { rev, doc }: Loaded = await (await fetch(API, { headers })).json()
  return { rev, content: { ...START, ...doc } }
}

/** What a visitor may see. The published files contain nothing else anyway. */
export const forVisitor = (c: Content): Content => {
  const open = <T extends { visible: string }>(list: T[]) => list.filter((x) => x.visible === 'public' && !(x as Partial<Entry>).draft)
  return {
    ...c,
    contacts: open(c.contacts).filter((x) => x.url),
    reviews: open(c.reviews),
    skills: open(c.skills),
    poems: open(c.poems),
    meetings: open(c.meetings),
    exercises: open(c.exercises),
    records: open(c.records),
    education: open(c.education),
    work: open(c.work),
    other: open(c.other),
    books: open(c.books),
    volunteering: open(c.volunteering),
    photos: open(c.photos),
    birthdays: [], projects: [], methods: [], myCalendar: null,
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
  const { say } = useProgress()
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

type ListKey = { [K in keyof Content]: Content[K] extends { id: string }[] ? K : never }[keyof Content]

/** Add, change, move and delete (with undo) for one content list. */
export function useList<K extends ListKey>(key: K) {
  type Item = Content[K][number]
  const { update, ...content } = useContent()
  const { say } = useProgress()
  const set = (change: (all: Item[]) => Item[]) => update((c) => ({ [key]: change(c[key] as Item[]) }) as Partial<Content>)
  return {
    items: content[key] as Item[],
    put: (item: Item, first = false) =>
      set((all) => (all.some((x) => x.id === item.id) ? all.map((x) => (x.id === item.id ? item : x)) : first ? [item, ...all] : [...all, item])),
    move: (item: Item, step: number) => set((all) => moved(all as { id: string }[], item.id, step) as Item[]),
    remove: (item: Item, name: L) => {
      let before: Item[] = []
      set((all) => { before = all; return all.filter((x) => x.id !== item.id) })
      say({ en: `Deleted “${name.en}”`, ru: `Удалено: «${name.ru}»` }, () => set(() => before))
    },
  }
}

export const useContent = () => useContext(Ctx)!
