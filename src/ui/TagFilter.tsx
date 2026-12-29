import { useI18n, type L } from '../core/i18n'

/** "All, this tag, that tag": one row of buttons, one of them pressed. */
export function TagFilter({ tags, all, chosen, choose, nameOf }: { tags: { tag: string; n: number }[]; all: number; chosen: string | null; choose: (tag: string | null) => void; nameOf: (tag: string) => L }) {
  const { t } = useI18n()
  return (
    <div className="filters" role="group" aria-label={t({ en: 'Show only', ru: 'Показать только', he: 'להציג רק', fr: 'Afficher seulement' })}>
      <button aria-pressed={!chosen} onClick={() => choose(null)}>{t({ en: 'All', ru: 'Все', he: 'הכול', fr: 'Tout' })} <small>{all}</small></button>
      {tags.map((x) => <button key={x.tag} aria-pressed={x.tag === chosen} onClick={() => choose(x.tag === chosen ? null : x.tag)}>{t(nameOf(x.tag))} <small>{x.n}</small></button>)}
    </div>
  )
}
