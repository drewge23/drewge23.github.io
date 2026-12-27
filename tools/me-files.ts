import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import type { Plugin } from 'vite'

/**
 * "Me" mode saves to files instead of a database.
 *   content/public.json   goes into the published site
 *   private/private.json  stays on this computer (ignored by Git, never read by a build)
 * Photo files follow the same rule: public/uploads/photos or private/photos.
 */
type Item = { id: string; visible?: string; sample?: boolean; draft?: boolean }
type Photo = Item & { file: string }
type Doc = Record<string, unknown>
type Held = Record<string, unknown>
type Places = { at: number; item: Item }[]

const LISTS = [
  'contacts', 'reviews', 'skills', 'poems',
  'meetings', 'methods', 'exercises', 'records', 'education', 'work', 'other', 'books', 'volunteering', 'photos',
]
/** Lists that are private as a whole. */
const NEVER = ['birthdays', 'projects']
const EVERYTHING_ELSE = ['texts', 'portrait', 'booking', 'bookingRows', 'bookingWeeks']
/** Single values that are never published. */
const PRIVATE = ['myCalendar']
/** Only an explicit "public" gets published; made-up levels and drafts never do. */
const isPublic = (x: Item) => x.visible === 'public' && !x.sample && !x.draft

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
  for (const key of PRIVATE) if (doc[key] != null) held[key] = doc[key]
  return { open, held }
}

export function join(open: Doc, held: Held): Doc {
  const doc: Doc = { ...open }
  for (const key of [...LISTS, ...NEVER]) {
    const list = [...((open[key] ?? []) as Item[])]
    for (const { at, item } of [...((held[key] ?? []) as Places)].sort((a, b) => a.at - b.at)) list.splice(at, 0, item)
    doc[key] = list
  }
  for (const key of PRIVATE) if (held[key] != null) doc[key] = held[key]
  return doc
}

const PHOTO = /^[0-9a-f]{16}\.jpg$/
const isLocal = (req: IncomingMessage) =>
  ['localhost', '127.0.0.1', '[::1]'].includes((req.headers.host ?? '').replace(/:\d+$/, ''))
const read = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8') : '')
/** Write next to the file, then swap, so a crash can't leave half a file. */
function write(file: string, data: string | Buffer) {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file + '.tmp', data)
  renameSync(file + '.tmp', file)
}

export function meFiles(privateDir?: string, home?: string): Plugin {
  let root = process.cwd()
  let dev = false
  const publicFile = () => path.join(root, 'content/public.json')
  const privateFile = () => path.join(privateDir ? path.resolve(root, privateDir) : path.join(root, 'private'), 'private.json')
  const photos = () => path.join(path.dirname(privateFile()), 'photos')
  const removedPhotos = () => path.join(photos(), 'removed')
  const uploads = () => path.join(root, 'public/uploads')
  const sharedPhotos = () => path.join(uploads(), 'photos')
  const photoDirs = () => [photos(), sharedPhotos(), removedPhotos()]
  const rev = () => createHash('sha1').update(read(publicFile()) + '\0' + read(privateFile())).digest('hex')

  function current() {
    const open = read(publicFile()), held = read(privateFile())
    return { rev: rev(), doc: open || held ? join(JSON.parse(open || '{}'), JSON.parse(held || '{}')) : null }
  }

  function store(doc: Doc) {
    if ([...LISTS, ...NEVER].some((k) => !Array.isArray(doc[k]))) throw new Error('bad content')
    const image = /^data:image\/jpeg;base64,(.+)$/.exec(String(doc.portrait ?? ''))
    if (image) {
      const data = Buffer.from(image[1], 'base64')
      const name = `portrait-${createHash('sha1').update(data).digest('hex').slice(0, 8)}.jpg`
      write(path.join(uploads(), name), data)
      doc.portrait = '/uploads/' + name
    }
    placePhotos(doc.photos as Photo[])
    const { open, held } = split(doc)
    write(privateFile(), JSON.stringify(held, null, 2) + '\n')
    write(publicFile(), JSON.stringify(open, null, 2) + '\n')
    // a replaced portrait must not stay online
    if (existsSync(uploads()))
      for (const f of readdirSync(uploads()))
        if (/^portrait-[0-9a-f]{8}\.jpg$/.test(f) && '/uploads/' + f !== doc.portrait) rmSync(path.join(uploads(), f))
    return { rev: rev(), portrait: doc.portrait ?? null }
  }

  /**
   * Puts every photo file where its item says: public ones into the site, the rest into the private folder.
   * Deleted ones go to photos/removed there, so "undo" (or a change of heart) can bring them back.
   */
  function placePhotos(list: Photo[]) {
    if (list.some((p) => !PHOTO.test(p.file))) throw new Error('bad photo')
    const open = new Set(list.filter(isPublic).map((p) => p.file))
    const held = new Set(list.map((p) => p.file).filter((f) => !open.has(f)))
    const all = photoDirs().flatMap((dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => PHOTO.test(f)) : []))
    for (const f of new Set([...all, ...open, ...held])) {
      const to = open.has(f) ? sharedPhotos() : held.has(f) ? photos() : removedPhotos()
      const from = photoDirs().filter((dir) => existsSync(path.join(dir, f)))
      if (!from.length) throw new Error('photo file is missing: ' + f)
      // copy, then delete: the private folder may be on another disk
      if (!from.includes(to)) write(path.join(to, f), readFileSync(path.join(from[0], f)))
      for (const dir of from) if (dir !== to) rmSync(path.join(dir, f))
    }
  }

  /** Photos in "me" mode: PUT stores a JPEG (private at first), GET shows one. Only this site on this computer can ask. */
  async function handlePhoto(req: IncomingMessage, res: ServerResponse) {
    const end = (status: number, type = 'text/plain', body: string | Buffer = '') => {
      res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }).end(body)
    }
    const from = req.headers['sec-fetch-site']
    if (!isLocal(req) || (from !== undefined && from !== 'same-origin' && from !== 'none')) return end(403)
    if (req.method === 'PUT') {
      if (req.headers['x-me'] !== '1') return end(403)
      const parts: Buffer[] = []
      for await (const part of req) parts.push(part as Buffer)
      const data = Buffer.concat(parts)
      if (data[0] !== 0xff || data[1] !== 0xd8) return end(415)
      const name = createHash('sha1').update(data).digest('hex').slice(0, 16) + '.jpg'
      write(path.join(photos(), name), data)
      return end(200, 'application/json', JSON.stringify({ file: name }))
    }
    const name = (req.url ?? '').replace(/^\//, '').replace(/\?.*$/, '')
    const file = PHOTO.test(name) && photoDirs().map((dir) => path.join(dir, name)).find((f) => existsSync(f))
    if (!file) return end(404)
    end(200, 'image/jpeg', readFileSync(file))
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(body))
    }
    // Other websites open in the browser can't add this header or use this host name.
    if (!isLocal(req) || req.headers['x-me'] !== '1') return send(403, {})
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
      root = home ?? c.root
      dev = c.command === 'serve'
    },
    configureServer(server) {
      server.middlewares.use('/__me/content', (req, res) => void handle(req, res))
      server.middlewares.use('/__me/photo', (req, res) => void handlePhoto(req, res))
    },
    resolveId: (id) => (id === 'virtual:content' ? '\0content' : undefined),
    load(id) {
      if (id !== '\0content') return
      if (dev) return 'export default null'
      const doc = JSON.parse(read(publicFile()) || 'null')
      for (const key of LISTS)
        if (((doc?.[key] ?? []) as Item[]).some((x) => !isPublic(x))) this.error(`content/public.json has a private item in "${key}"`)
      for (const key of [...NEVER, ...PRIVATE]) if (doc && key in doc) this.error(`content/public.json must not contain "${key}"`)
      const listed = ((doc?.photos ?? []) as Photo[]).map((p) => p.file)
      const files = existsSync(sharedPhotos()) ? readdirSync(sharedPhotos()).filter((f) => !f.startsWith('.')) : []
      const stray = files.find((f) => !listed.includes(f)), missing = listed.find((f) => !files.includes(f))
      if (stray) this.error(`public/uploads/photos/${stray} is not a public photo; it must not be published`)
      if (missing) this.error(`the public photo ${missing} has no file in public/uploads/photos`)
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
