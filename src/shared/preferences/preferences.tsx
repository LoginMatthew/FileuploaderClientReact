import { createContext, useCallback, useContext, useLayoutEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { isLanguage, translate } from '../i18n/translations'
import type { Language, Message } from '../i18n/translations'

type Theme = 'light' | 'dark'

interface Preferences {
  language: Language
  setLanguage: (language: Language) => void
  theme: Theme
  toggleTheme: () => void
  t: (message: Message) => string
}

const PreferencesContext = createContext<Preferences | null>(null)
const languageKey = 'fileuploader-react.language'
const themeKey = 'fileuploader-react.theme'

function readPreference(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function savePreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // The preference still applies for this session when browser storage is unavailable.
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = readPreference(languageKey)
    if (isLanguage(saved)) return saved

    const browserLanguage = window.navigator.language.split('-')[0]?.toLowerCase() ?? ''
    return isLanguage(browserLanguage) ? browserLanguage : 'en'
  })
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = readPreference(themeKey)
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useLayoutEffect(() => {
    document.documentElement.lang = language
    savePreference(languageKey, language)
  }, [language])

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    savePreference(themeKey, theme)
  }, [theme])

  const toggleTheme = useCallback(() => setTheme(previous => previous === 'light' ? 'dark' : 'light'), [])
  const t = useCallback((message: Message) => translate(language, message), [language])

  return <PreferencesContext.Provider value={{ language, setLanguage, theme, toggleTheme, t }}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): Preferences {
  const preferences = useContext(PreferencesContext)
  if (!preferences) throw new Error('PreferencesProvider is missing')
  return preferences
}
