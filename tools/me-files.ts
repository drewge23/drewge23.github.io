import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import type { Plugin } from 'vite'
import { fetchWeek, type CalendarSettings } from './busy.ts'

/**
 * "Me" mode saves to files instead of a database.
 *   content/public.json   goes into the published site
 *   private/private.json  stays on this computer (ignored by Git, never read by a build)
 */
type Item = { id: string; visible?: string; sample?: boolean }
type Doc = Record<string, unknown>
type Held = Record<string, { at: number; item: Item }[]>

const LISTS = ['contacts', 'reviews', 'skills', 'poems']
/** Lists that are private as a whole. */
const NEVER = ['birthdays']
const EVERYTHING_ELSE = ['texts', 'portrait', 'calendar']
/** Only an explicit "public" gets published; made-up levels never do. */
const isPublic = (x: Item) => x.visible === 'public' && !x.sample

export function split(doc: Doc): { open: Doc; held: Held } {
  const open: Doc = {}
  const held: Held = {}
  for (const key of EVERYTHING_ELSE) if (doc[key] != null) open[key] = doc[key]
  for (const key of LISTS) {
    const list = (doc[key] ?? []) as Item[]
    open[key] = list.filter(isPublic)
    held[key] = list.flatMap((item, at) => (isPublic(item) ? [] : [{ at, item }]))
  }
  for (const key of NEVER) held[key] = ((doc[key] ?? []) as Item[]).map((item, at) => ({ at, item }))
  return { open, held }
}

export function join(open: Doc, held: Held): Doc {
  const doc: Doc = { ...open }
  for (const key of [...LISTS, ...NEVER]) {
    const list = [...((open[key] ?? []) as Item[])]
    for (const { at, item } of [...(held[key] ?? [])].sort((a, b) => a.at - b.at)) list.splice(at, 0, item)
    doc[key] = list
  }
  return doc
}

const read = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8') : '')
/** Write next to the file, then swap, so a crash can't leave half a file. */
function write(file: string, data: string | Buffer) {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file + '.tmp', data)
  renameSync(file + '.tmp', file)
}

export function meFiles(privateDir?: string, calendarUrl?: string): Plugin {
  let root = process.cwd()
  let dev = false
  const publicFile = () => path.join(root, 'content/public.json')
  const privateFile = () => path.join(privateDir ? path.resolve(root, privateDir) : path.join(root, 'private'), 'private.json')
  const uploads = () => path.join(root, 'public/uploads')
  const rev = () => createHash('sha1').update(read(publicFile()) + '\0' + read(privateFile())).digest('hex')

  function current() {
    const open = read(publicFile()), held = read(privateFile())
    return { rev: rev(), doc: open || held ? join(JSON.parse(open || '{}'), JSON.parse(held || '{}')) : null }
  }

  function store(doc: Doc) {
    if (LISTS.some((k) => !Array.isArray(doc[k]))) throw new Error('bad content')
    const image = /^data:image\/jpeg;base64,(.+)$/.exec(String(doc.portrait ?? ''))
    if (image) {
      const data = Buffer.from(image[1], 'base64')
      const name = `portrait-${createHash('sha1').update(data).digest('hex').slice(0, 8)}.jpg`
      write(path.join(uploads(), name), data)
      doc.portrait = '/uploads/' + name
    }
    const { open, held } = split(doc)
    write(privateFile(), JSON.stringify(held, null, 2) + '\n')
    write(publicFile(), JSON.stringify(open, null, 2) + '\n')
    // a replaced portrait must not stay online
    if (existsSync(uploads()))
      for (const f of readdirSync(uploads()))
        if (/^portrait-[0-9a-f]{8}\.jpg$/.test(f) && '/uploads/' + f !== doc.portrait) rmSync(path.join(uploads(), f))
    return { rev: rev(), portrait: doc.portrait ?? null }
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(body))
    }
    // Other websites open in the browser can't add this header or use this host name.
    const host = (req.headers.host ?? '').replace(/:\d+$/, '')
    if (!['localhost', '127.0.0.1', '[::1]'].includes(host) || req.headers['x-me'] !== '1') return send(403, {})
    try {
      if (req.method === 'GET') return send(200, current())
      if (req.method !== 'PUT') return send(405, {})
      const parts: Buffer[] = []
      for await (const part of req) parts.push(part as Buffer)
      const body = JSON.parse(Buffer.concat(parts).toString('utf8'))
      if (body.rev !== rev()) return send(409, current())
      send(200, store(body.doc))
    } catch (e) {
      console.error('[me] save failed:', e)
      send(500, {})
    }
  }

  return {
    name: 'me-files',
    config: () => ({ server: { watch: { ignored: ['**/content/**/*.json*', '**/private/**'] } } }),
    configResolved(c) {
      root = c.root
      dev = c.command === 'serve'
    },
    configureServer(server) {
      server.middlewares.use('/__me/content', (req, res) => void handle(req, res))
      // Same data the live site gets, if the calendar address is in .env.local.
      server.middlewares.use('/busy.json', (_req, res) => {
        const settings = current().doc?.calendar as CalendarSettings | null | undefined
        void (calendarUrl && settings ? fetchWeek(calendarUrl, settings) : Promise.resolve(null)).then((week) =>
          res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(week)),
        )
      })
    },
    resolveId: (id) => (id === 'virtual:content' ? '\0content' : undefined),
    load(id) {
      if (id !== '\0content') return
      if (dev) return 'export default null'
      const doc = JSON.parse(read(publicFile()) || 'null')
      for (const key of LISTS)
        if (((doc?.[key] ?? []) as Item[]).some((x) => !isPublic(x))) this.error(`content/public.json has a private item in "${key}"`)
      for (const key of NEVER) if (doc && key in doc) this.error(`content/public.json must not contain "${key}"`)
      return `export default ${JSON.stringify(doc)}`
    },
    /** Real pages for every public tab, so links and link previews work on plain file hosting. */
    writeBundle(options) {
      const out = options.dir!
      const shell = readFileSync(path.join(out, 'index.html'))
      const registry = read(path.join(root, 'src/modules/registry.ts'))
      for (const entry of registry.split(/\{\s*id: '/).slice(1)) {
        const route = /path: '\/([a-z-]+)'/.exec(entry)?.[1]
        if (!route || !entry.includes("access: 'public'") || !/\bPage: \w/.test(entry)) continue
        mkdirSync(path.join(out, route), { recursive: true })
        writeFileSync(path.join(out, route, 'index.html'), shell)
      }
      writeFileSync(path.join(out, '404.html'), shell)
    },
  }
}
