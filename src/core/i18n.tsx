import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { load, save } from './storage'

export type Lang = 'en' | 'ru' | 'he' | 'fr'
export const LANGS: { id: Lang; name: string; rtl?: boolean }[] = [
  { id: 'en', name: 'English' },
  { id: 'ru', name: 'Русский' },
  { id: 'he', name: 'עברית', rtl: true },
  { id: 'fr', name: 'Français' },
]
/** One piece of text in the site languages. Hebrew and French are optional: without them English is shown. Texts that only Andrei sees have just English and Russian. */
export type L = { en: string; ru: string; he?: string; fr?: string }

/** The first visit starts in the language of the browser, if the site has it. Some old ones call Hebrew "iw". */
const initial = (): Lang => {
  const own = navigator.language.toLowerCase().replace(/^iw/, 'he')
  return load<Lang | null>('lang', null) ?? LANGS.find((l) => own.startsWith(l.id))?.id ?? 'en'
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (l: L) => string } | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initial)
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = LANGS.find((l) => l.id === lang)?.rtl ? 'rtl' : 'ltr'
    save('lang', lang)
  }, [lang])
  const value = useMemo(() => ({ lang, setLang, t: (l: L) => l[lang] || l.en || l.ru }), [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)!
