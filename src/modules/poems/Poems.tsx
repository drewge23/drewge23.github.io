import { lazy, useState } from 'react'
import type { Poem, Visibility } from '../../content/site'
import { useContent, useList } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { useSession } from '../../core/session'
import { useProgress } from '../../core/progress'
import { Pencil, Title } from '../../ui/bits'
import { useEditor, VISIBILITY } from '../../ui/Editor'
import { Mover } from '../../ui/entries'
import { OwnBook } from './OwnBook'
import { Slot } from '../../games/Slot'

const Magnets = lazy(() => import('../../games/Magnets'))

/** The poems are in Russian, so their labels are too; the word magnets speak every language. */
const ru = (s: string) => ({ en: s, ru: s })
const nameOf = (p: Poem) => p.title || p.text.trim().split('\n')[0].replace(/[\s.,;:—–-]+$/, '') + '…'

export function Poems() {
  const { lang, t } = useI18n()
  const { role } = useSession()
  const owner = role === 'owner'
  const { say } = useProgress()
  const { poems, update } = useContent()
  const { move } = useList('poems')
  const edit = useEditor()
  const [openId, setOpenId] = useState<string | null>(null)
  /** In the other languages the poems wait to be asked for; the site keeps its language. */
  const [asked, setAsked] = useState(false)
  const seen = lang === 'ru' || owner || asked
  const at = Math.max(0, poems.findIndex((p) => p.id === openId))
  const poem: Poem | undefined = poems[at]

  const open = (p?: Poem) =>
    edit({
      title: ru(p ? 'Изменить стихотворение' : 'Новое стихотворение'),
      values: { title: p?.title ?? '', text: p?.text ?? '', date: p?.date ?? '', visible: p?.visible ?? 'private' },
      fields: () => [
        { key: 'title', label: ru('Название'), hint: ru('Можно оставить пустым: тогда в списке будет первая строка.') },
        { key: 'text', label: ru('Текст'), type: 'area', rows: 12 },
        { key: 'date', label: ru('Когда написано'), hint: ru('В любом виде: 2024, май 2024…') },
        VISIBILITY,
      ],
      check: (v) => (v.text.trim() ? null : ru('Стихотворение пустое.')),
      onSave: (v) => {
        const next: Poem = {
          id: p?.id ?? crypto.randomUUID(), title: v.title.trim(), date: v.date.trim(),
          text: v.text.replace(/\r/g, '').replace(/^\n+|\s+$/g, ''), visible: v.visible as Visibility,
        }
        update(({ poems: all }) => ({ poems: p ? all.map((x) => (x.id === p.id ? next : x)) : [next, ...all] }))
        setOpenId(next.id)
      },
      remove: p && {
        label: ru('удалить'),
        run: () => {
          let before: Poem[] = []
          update(({ poems: all }) => { before = all; return { poems: all.filter((x) => x.id !== p.id) } })
          say(ru('Стихотворение удалено'), () => update(() => ({ poems: before })))
        },
      },
    })

  return (
    <>
      <Title id="poems.title" fill="var(--purple)" />
      <Slot><Magnets poems={poems.map((p) => p.text)} /></Slot>
      <OwnBook />
      {owner && <button className="btn save start" onClick={() => open()}>Добавить стихотворение +</button>}
      {!poem && owner && <p className="note">Стихов пока нет. Гости видят здесь только магниты со словами.</p>}
      {poem && !seen && (
        <div className="box soon">
          <p>{t({ en: 'My poems are in Russian.', ru: '', he: 'השירים שלי ברוסית.', fr: 'Mes poèmes sont en russe.' })}</p>
          <button className="btn" onClick={() => setAsked(true)}>{t({ en: 'Read them in Russian', ru: '', he: 'לקרוא אותם ברוסית', fr: 'Les lire en russe' })}</button>
        </div>
      )}
      {poem && seen && (
        <div lang="ru" dir="ltr" className={'poems' + (poems.length > 1 ? '' : ' single')}>
          {poems.length > 1 && (
            <ul className="contents" aria-label="Все стихи">
              {poems.map((p, i) => (
                <li key={p.id} className={owner ? 'movable' : undefined}>
                  <button aria-pressed={i === at} onClick={() => setOpenId(p.id)}>
                    {nameOf(p)}{p.visible === 'private' && <small>только я</small>}
                  </button>
                  <Mover name={nameOf(p)} at={i} of={poems.length} move={(step) => { setOpenId(poem.id); move(p, step) }} />
                </li>
              ))}
            </ul>
          )}
          <article key={poem.id} className={'box poem' + (poem.visible === 'private' ? ' secret' : '')}>
            {(poem.title || owner) && (
              <h2>{poem.title}{owner && <Pencil label={nameOf(poem)} onClick={() => open(poem)} />}</h2>
            )}
            <p className="verse">{poem.text}</p>
            {poem.date && <p className="when">{poem.date}</p>}
          </article>
        </div>
      )}
    </>
  )
}
