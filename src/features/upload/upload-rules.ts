import type { Language, Message } from '../../shared/i18n/translations'

export const maxUploadFiles = 10
export const bytesPerMiB = 1024 * 1024

export interface UploadLimits {
  maxFileSizeMiB: number
  maxBatchSizeMiB: number
}

export function validateSelection(files: readonly Pick<File, 'size'>[], limits: UploadLimits): Message | undefined {
  if (files.length === 0) return 'chooseFiles'
  if (files.length > maxUploadFiles) return { key: 'chooseMaxFiles', values: { count: maxUploadFiles } }
  if (files.some(file => file.size === 0)) return 'emptyFiles'

  const perFile = limits.maxFileSizeMiB * bytesPerMiB
  const total = limits.maxBatchSizeMiB * bytesPerMiB

  if (files.some(file => file.size > perFile)) return { key: 'perFileValidation', values: { size: limits.maxFileSizeMiB } }
  if (files.reduce((sum, file) => sum + file.size, 0) > total) return { key: 'batchValidation', values: { size: limits.maxBatchSizeMiB } }
  return undefined
}

export function formatFileSize(bytes: number, language: Language): string {
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  if (bytes < 1024) return format.format(bytes) + ' B'

  return bytes < bytesPerMiB ? format.format(bytes / 1024) + ' KiB' : format.format(bytes / bytesPerMiB) + ' MiB'
}
