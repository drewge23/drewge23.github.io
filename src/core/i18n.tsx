import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { load, save } from './storage'

export type Lang = 'en' | 'ru'
export const LANGS: Lang[] = ['en', 'ru']
/** One piece of text in every site language. A new language = one more key here. */
export type L = Record<Lang, string>

const initial = (): Lang =>
  load<Lang | null>('lang', null) ?? (navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en')

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (l: L) => string } | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initial)
  useEffect(() => {
    document.documentElement.lang = lang
    save('lang', lang)
  }, [lang])
  const value = useMemo(() => ({ lang, setLang, t: (l: L) => l[lang] || l.en || l.ru }), [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)!
