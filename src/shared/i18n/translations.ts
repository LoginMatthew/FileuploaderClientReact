import { de } from './catalogs/de'
import { en } from './catalogs/en'
import type { TranslationCatalog, TranslationKey } from './catalogs/en'
import { fr } from './catalogs/fr'
import { hu } from './catalogs/hu'
import { ja } from './catalogs/ja'

export type { TranslationKey } from './catalogs/en'

export const languages = {
  en: 'English',
  hu: 'Magyar',
  de: 'Deutsch',
  ja: '日本語',
  fr: 'Français',
} as const

export type Language = keyof typeof languages
export type Message = TranslationKey | { key: TranslationKey; values: Readonly<Record<string, string | number>> }

const catalogs = { en, hu, de, ja, fr } satisfies Record<Language, TranslationCatalog>
export const translationKeys = Object.keys(en).filter(isTranslationKey)

export function isLanguage(value: string): value is Language {
  return Object.hasOwn(languages, value)
}

export function isTranslationKey(key: string): key is TranslationKey {
  return Object.hasOwn(en, key)
}

export function translate(language: Language, message: Message): string {
  if (typeof message === 'string') return catalogs[language][message]

  return catalogs[language][message.key].replace(/\{([a-z]+)\}/gi, (placeholder, key: string) => {
    if (!Object.hasOwn(message.values, key)) return placeholder

    const value = message.values[key]
    return typeof value === 'number' ? new Intl.NumberFormat(language).format(value) : value ?? placeholder
  })
}
