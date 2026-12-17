import { assertOk, jsonBody, readJson } from '../../shared/api/http'
import { pageParams } from '../../shared/api/page-query'
import type { TableQuery } from '../../shared/ui/data-table'
import { sessionClient } from '../auth/session-client'
import type { PageResult } from '../files/file.types'
import type { AuditColumn, AuditEntry, SystemSettings } from './admin.types'

export async function getSettings(signal: AbortSignal) {
  return readJson<SystemSettings>(await sessionClient.request('/api/System/settings', { signal }))
}

export async function saveSettings(settings: SystemSettings) {
  await assertOk(await sessionClient.request('/api/System/settings', { method: 'PUT', ...jsonBody(settings) }))
}

export function auditParams(query: TableQuery<AuditColumn>, matchingActions: readonly string[]) {
  const params = pageParams(query)
  for (const action of matchingActions) params.append('actionMatches', action)
  return params
}

export async function getAudit(query: TableQuery<AuditColumn>, actions: readonly string[], signal: AbortSignal) {
  return readJson<PageResult<AuditEntry>>(await sessionClient.request('/api/System/audit?' + auditParams(query, actions), { signal }))
}
