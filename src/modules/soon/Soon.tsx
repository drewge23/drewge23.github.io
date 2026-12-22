import { useI18n } from '../../core/i18n'
import type { Module } from '../registry'

export function Soon({ m }: { m: Module }) {
  const { t } = useI18n()
  return (
    <>
      <h1 className="title"><span className="boxed" style={{ background: m.color }}>{t(m.label)}</span></h1>
      <div className="box soon">
        <p>{t(m.plan!)}</p>
        <b className="tag">{t({ en: `Planned for stage ${m.stage}`, ru: `План: этап ${m.stage}` })}</b>
      </div>
    </>
  )
}
