import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/http'
import { messageForError } from '../api/errors'
import { isLanguage, languages, translate, translationKeys } from './translations'

const selectable = Object.keys(languages).filter(isLanguage)
const placeholders = (text: string) => (text.match(/\{[a-z]+\}/gi) ?? []).sort()

describe('translation catalogs', () => {
  it('covers every UI and error key in all five languages and preserves placeholders', () => {
    expect(selectable).toHaveLength(5)
    for (const language of selectable) {
      for (const key of translationKeys) {
        const label = translate(language, key)
        expect(label.trim(), language + ': ' + key).not.toBe('')
        expect(placeholders(label), language + ': ' + key).toEqual(placeholders(translate('en', key)))
      }
    }
  })

  it('localizes a recognized server problem and a success notification', () => {
    const key = messageForError(new ApiError(415, 'errorBlockedExtension'), 'uploadFailed')
    expect(key).toBe('errorBlockedExtension')

    expect(new Set(selectable.map(language => translate(language, key))).size).toBe(5)
    expect(new Set(selectable.map(language => translate(language, { key: 'uploadedMany', values: { count: 2 } }))).size).toBe(5)
  })

  it('renders names as supplied and uses the selected number format', () => {
    expect(translate('fr', { key: 'fileDownloadReady', values: { name: 'Nyári terv.txt' } })).toContain('Nyári terv.txt')
    expect(translate('de', { key: 'manyFiles', values: { count: 1234 } })).toBe('1.234 Dateien')
  })

  it('uses a localized fallback for unrecognized server details', () => {
    expect(messageForError(new ApiError(500, 'errorUnknown'), 'uploadFailed')).toBe('uploadFailed')
    expect(messageForError(new ApiError(413), 'uploadFailed')).toBe('errorUploadLimits')
  })
})
