'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { Lang, TextMap } from '@/lib/i18n'
import { TEXT } from '@/lib/i18n'

interface LanguageContextValue {
  lang: Lang
  t: TextMap
  setLang: (lang: Lang) => void
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'zh',
  t: TEXT.zh,
  setLang: () => {},
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('zh')

  useEffect(() => {
    const saved = localStorage.getItem('mj_lang') as Lang | null
    if (saved === 'zh' || saved === 'en') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(saved)
      document.cookie = `mj_lang=${saved};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`
    }
  }, [])

  function setLang(l: Lang) {
    setLangState(l)
    localStorage.setItem('mj_lang', l)
    document.cookie = `mj_lang=${l};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`
  }

  return (
    <LanguageContext.Provider value={{ lang, t: TEXT[lang], setLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
