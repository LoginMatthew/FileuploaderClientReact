import { assertOk, jsonBody, readJson } from '../../shared/api/http'
import { pageParams } from '../../shared/api/page-query'
import type { TableQuery } from '../../shared/ui/data-table'
import { sessionClient } from '../auth/session-client'
import type { Role } from '../auth/session.types'
import type { PageResult } from '../files/file.types'
import type { DirectoryUser, UserAction, UserColumn, UserFilter } from './user.types'

export async function listUsers(query: TableQuery<UserColumn>, filter: UserFilter, deleted: boolean, signal: AbortSignal) {
  const params = pageParams(query)
  params.set('selectedType', filter)
  params.set('deletedOnly', String(deleted))
  return readJson<PageResult<DirectoryUser>>(await sessionClient.request('/api/User?' + params, { signal }))
}

export async function changeUser(
  id: number, action: UserAction, changes?: { role: Role | null; newPassword?: string },
): Promise<void> {
  const path = '/api/User/' + id
  if (action === 'edit' && changes) {
    await assertOk(await sessionClient.request(path, { method: 'PUT', ...jsonBody(changes) }))
    return
  }
  if (action === 'delete') {
    await assertOk(await sessionClient.request(path, { method: 'DELETE' }))
    return
  }
  if (action === 'restore' || action === 'approve') {
    await assertOk(await sessionClient.request(path + '/' + action, { method: 'POST', ...jsonBody({}) }))
    return
  }
  throw new TypeError('Changes are required for an edit')
}
