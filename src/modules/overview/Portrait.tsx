import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { TEXTS, type TextId } from '../../content/site'
import { useContent } from '../../core/content'
import { useI18n, type L } from '../../core/i18n'
import { useSession } from '../../core/session'
import { Pencil, Text } from '../../ui/bits'
import { both, readBoth, split, useEditor } from '../../ui/Editor'
import { Face } from './Face'

const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean)
const mixed = <T,>(list: T[]) => list.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
/** A tip, a fact, a tip, a fact… in a new order every time. */
function shuffle(tips: string[], facts: string[]) {
  const [a, b] = [mixed(tips), mixed(facts)]
  return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter((x) => x !== undefined)
}
/** Milliseconds between one word and the next, and how long the whole line stays. */
const BETWEEN = 110
const stays = (words: number) => 2200 + words * 330

/** The photo talks when pressed: words come up over it and fade away. */
export function Portrait() {
  const { t, lang } = useI18n()
  const { role } = useSession()
  const { portrait, text, raw, update } = useContent()
  const edit = useEditor()
  const [seed, setSeed] = useState(5)
  const [said, setSaid] = useState<{ n: number; words: string[] } | null>(null)
  const queue = useRef<string[]>([])
  const label = t({ en: 'Portrait', ru: 'Портрет', he: 'דיוקן', fr: 'Portrait' })

  // the other language starts afresh
  useEffect(() => { queue.current = []; setSaid(null) }, [lang])
  useEffect(() => {
    if (!said) return
    const id = setTimeout(() => setSaid(null), stays(said.words.length) + said.words.length * 40 + 700)
    return () => clearTimeout(id)
  }, [said])

  const speak = () => {
    if (!queue.current.length) queue.current = shuffle(lines(text('photo.tips')), lines(text('photo.facts')))
    const line = queue.current.shift()
    if (line) setSaid({ n: (said?.n ?? 0) + 1, words: line.split(/[ \t]+/) })
  }
  const LINES = [['photo.tips', 'tips'], ['photo.facts', 'facts']] as const
  const HINT: L = { en: 'One per line. They come up when somebody presses the photo.', ru: 'По одному на строке. Появляются, когда нажимают на фото.' }

  return (
    <figure className="portrait">
      <div className="picture">
        {portrait ? <img src={portrait} alt={`${label}: ${text('name')}`} /> : <Face seed={seed} />}
        <button className="speak" onClick={speak} aria-label={t({ en: 'Tell me something', ru: 'Расскажи что-нибудь', he: 'ספרו לי משהו', fr: 'Dis-moi quelque chose' })}><span className="psst" aria-hidden="true">…</span></button>
        {said && (
          <p key={said.n} className="words" aria-hidden="true">
            {said.words.map((w, i) => (
              <span key={i} style={{ '--in': i * BETWEEN + 'ms', '--out': stays(said.words.length) + i * 40 + 'ms' } as CSSProperties}>{w}</span>
            ))}
          </p>
        )}
        <span className="sr" role="status">{said?.words.join(' ')}</span>
      </div>
      <figcaption className="plinth">
        {portrait ? <span><Text id="portrait.text" /></span> : (
          <button onClick={() => setSeed(seed + 1)}>{t({ en: 'Shuffle my face', ru: 'Перемешать лицо', he: 'לערבב את הפנים', fr: 'Mélanger le visage' })}</button>
        )}
      </figcaption>
      {role === 'owner' && (
        <Pencil
          label={label}
          onClick={() =>
            edit({
              title: { en: 'Portrait', ru: 'Портрет', he: 'דיוקן', fr: 'Portrait' },
              values: { photo: portrait ?? '', ...split(raw('photo.tips'), 'tips'), ...split(raw('photo.facts'), 'facts') },
              fields: () => [
                { key: 'photo', type: 'image', label: { en: 'Photo', ru: 'Фото', he: 'תמונה', fr: 'Photo' } },
                ...both('tips', { en: 'Tips about the site', ru: 'Подсказки о сайте' }, 'area', HINT),
                ...both('facts', { en: 'Facts about the universe', ru: 'Факты о Вселенной' }, 'area', HINT),
              ],
              onSave: (v) => {
                queue.current = []
                update((c) => {
                  const texts = { ...c.texts }
                  for (const [id, key] of LINES) {
                    const now = readBoth(v, key), usual: L = TEXTS[id as TextId]
                    // left as it was, or emptied = the original ones
                    if (!now.en || (now.en === usual.en && now.ru === usual.ru && !now.he && !now.fr)) delete texts[id]
                    else texts[id] = now
                  }
                  return { portrait: v.photo || null, texts }
                })
              },
              remove: portrait ? { label: { en: 'use the drawn portrait', ru: 'вернуть рисованный портрет' }, run: () => update(() => ({ portrait: null })) } : undefined,
            })
          }
        />
      )}
    </figure>
  )
}
