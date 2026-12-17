import type { TranslationKey } from '../../shared/i18n/translations'
import type { SystemSettings } from './admin.types'

export const limits = {
  hourlyUploadLimit: [0, 100000],
  dailyUploadLimit: [0, 100000],
  maxFileSizeMiB: [1, 25],
  maxBatchSizeMiB: [1, 100],
} as const

export function validateSettings(settings: SystemSettings): TranslationKey | undefined {
  for (const field of Object.keys(limits) as Array<keyof typeof limits>) {
    const [min, max] = limits[field]
    const value = settings[field]
    if (!Number.isInteger(value) || value < min || value > max) return 'errorValidation'
  }
  if (settings.announcement.length > 500 || settings.blockedExtensions.length > 500) return 'errorValidation'
  if (settings.blockedExtensions.split(',').map(value => value.trim()).filter(Boolean)
    .some(extension => !/^[a-z0-9]{1,12}$/i.test(extension.replace(/^\.+/, '')))) return 'errorExtensionsFormat'
  if (settings.maxBatchSizeMiB < settings.maxFileSizeMiB) return 'errorUploadLimitOrder'
  return undefined
}

export function parseSettingsForm(data: FormData): SystemSettings {
  const number = (key: keyof typeof limits) => {
    const value = String(data.get(key) ?? '').trim()
    return value ? Number(value) : NaN
  }
  return {
    announcement: String(data.get('announcement') ?? '').trim(),
    blockedExtensions: String(data.get('blockedExtensions') ?? '').trim(),
    hourlyUploadLimit: number('hourlyUploadLimit'),
    dailyUploadLimit: number('dailyUploadLimit'),
    maxFileSizeMiB: number('maxFileSizeMiB'),
    maxBatchSizeMiB: number('maxBatchSizeMiB'),
  }
}
