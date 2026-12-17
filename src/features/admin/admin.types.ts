export interface SystemSettings {
  announcement: string
  blockedExtensions: string
  hourlyUploadLimit: number
  dailyUploadLimit: number
  maxFileSizeMiB: number
  maxBatchSizeMiB: number
  updatedAt?: string | null
}

export interface AuditEntry {
  id: number
  occurredAt: string
  actorName: string | null
  action: string
  target: string | null
  fileCount: number
}

export type AuditColumn = 'time' | 'actor' | 'action' | 'target' | 'files'
