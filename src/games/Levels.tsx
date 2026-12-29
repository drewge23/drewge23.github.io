import { useI18n } from '../core/i18n'

/** Numbered buttons above a puzzle. `done` ones have a mark. */
export function Levels({ count, at, go, done }: { count: number; at: number; go: (n: number) => void; done?: (n: number) => boolean }) {
  const { t } = useI18n()
  return (
    <div className="levels" role="group" aria-label={t({ en: 'Which task', ru: 'Какая задача', he: 'איזו משימה', fr: 'Quel exercice' })}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} aria-pressed={i === at} className={done?.(i) ? 'done' : undefined} onClick={() => go(i)}>
          {i + 1}{done?.(i) && <span className="sr">, {t({ en: 'solved', ru: 'решена', he: 'נפתרה', fr: 'résolu' })}</span>}
        </button>
      ))}
    </div>
  )
}
