import { sessionClient } from '../auth/session-client'
import { readJson } from '../../shared/api/http'
import type { FileRecord } from '../files/file.types'
import type { UploadLimits } from './upload-rules'

export interface UploadRequest {
  files: File[]
  isPrivate: boolean
  name: string
  description: string
}

export async function getUploadLimits(signal?: AbortSignal): Promise<UploadLimits> {
  const response = await sessionClient.request('/api/System/upload-limits', { signal })
  return readJson<UploadLimits>(response)
}

export function buildUploadBody(request: UploadRequest): FormData {
  const body = new FormData()
  for (const file of request.files) body.append('files', file)
  body.set('isPrivate', String(request.isPrivate))

  if (request.files.length === 1) {
    if (request.name.trim()) body.set('name', request.name.trim())
    if (request.description.trim()) body.set('description', request.description.trim())
  }

  return body
}

export async function uploadFiles(request: UploadRequest): Promise<FileRecord[]> {
  const response = await sessionClient.request('/api/File', {
    method: 'POST',
    body: buildUploadBody(request),
    timeoutMs: 180_000,
  })

  return readJson<FileRecord[]>(response)
}
