import { sessionClient } from '../auth/session-client'
import { assertOk, readJson } from '../../shared/api/http'
import type { FileQuery, FileRecord, PageResult } from './file.types'

export function fileSearchParams(query: FileQuery): URLSearchParams {
  return new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    selectedType: query.category,
    filterNameSearch: query.search.trim(),
    sortBy: query.sortBy,
    isDescendingOrder: String(query.descending),
  })
}

export async function listFiles(query: FileQuery, signal?: AbortSignal): Promise<PageResult<FileRecord>> {
  const response = await sessionClient.request('/api/File?' + fileSearchParams(query), { signal })
  return readJson<PageResult<FileRecord>>(response)
}

export async function downloadFile(file: FileRecord): Promise<void> {
  const response = await sessionClient.request('/api/File/' + encodeURIComponent(file.id) + '/content', { timeoutMs: 180_000 })
  await assertOk(response)

  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = file.downloadName
  document.body.append(link)

  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
