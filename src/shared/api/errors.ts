import { isTranslationKey } from '../i18n/translations'
import type { TranslationKey } from '../i18n/translations'
import { ApiError } from './http'

export function messageForError(error: unknown, fallback: TranslationKey): TranslationKey {
  if (error instanceof ApiError) {
    const { code, status } = error
    if (code?.startsWith('error') && isTranslationKey(code)) return code
    if (status === 401) return 'errorSessionExpired'
    if (status === 403) return 'errorPermission'
    if (status === 404) return 'errorItemUnavailable'
    if (status === 413) return 'errorUploadLimits'
    if (status === 429) return 'errorTooManyRequests'
    if (status === 502 || status === 503 || status === 504) return 'errorApiUnavailable'
  }

  if (error instanceof DOMException && error.name === 'TimeoutError') return 'errorTimeout'
  if (error instanceof TypeError) return 'errorNetwork'
  return fallback
}
