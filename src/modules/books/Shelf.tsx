import type { CSSProperties } from 'react'
import { useContent } from '../../core/content'
import { useI18n } from '../../core/i18n'
import { Link } from '../../core/router'
import { Text } from '../../ui/bits'
import { COVERS, hash } from './look'

/** Books that lie flat so their names can be read, and how many stand before them. */
const LYING = 4, BEFORE = 4
/** Longer names don't fit on a lying book. */
const SHORT = 21

/** A shelf with the real books on the overview. All of it is one link to the books. */
export function Shelf() {
  const { t } = useI18n()
  const { books } = useContent()
  if (!books.length) return null
  const lying = books.filter((b) => t(b.title).length <= SHORT).slice(0, LYING)
  const standing = books.filter((b) => !lying.includes(b))
  const cover = (id: string) => ({ '--cover': COVERS[books.findIndex((b) => b.id === id) % COVERS.length] })
  const stand = (list: typeof books) =>
    list.map((b) => {
      const h = hash(b.id)
      return <li key={b.id}><i className={h % 3 ? 'banded' : ''} style={{ ...cover(b.id), width: 19 + (h % 5) * 4, height: 78 + ((h >> 3) % 6) * 8 } as CSSProperties} /></li>
    })
  return (
    <section className="shelf-part" aria-labelledby="shelf-h">
      <h2 id="shelf-h"><Text id="books.title" /></h2>
      <Link to="/exercises#books" className="shelf">
        <ul aria-hidden="true" dir="ltr">
          {stand(standing.slice(0, BEFORE))}
          {lying.length > 0 && <li className="lying">{lying.map((b) => <b key={b.id} dir="auto" style={{ ...cover(b.id), width: 84 + (hash(b.id) % 5) * 4 + '%' } as CSSProperties}>{t(b.title)}</b>)}</li>}
          {stand(standing.slice(BEFORE))}
        </ul>
        <span>{t({ en: `See all ${books.length}`, ru: `Смотреть все ${books.length}` })}</span>
      </Link>
    </section>
  )
}
