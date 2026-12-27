import { useI18n } from '../core/i18n'

/** Numbered buttons above a puzzle. */
export function Levels({ count, at, go }: { count: number; at: number; go: (n: number) => void }) {
  const { t } = useI18n()
  return (
    <div className="seg" role="group" aria-label={t({ en: 'Which puzzle', ru: 'Какая задача' })}>
      {Array.from({ length: count }, (_, i) => <button key={i} aria-pressed={i === at} onClick={() => go(i)}>{i + 1}</button>)}
    </div>
  )
}
