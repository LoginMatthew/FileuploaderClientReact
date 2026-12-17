const jsonHeaders = { 'Content-Type': 'application/json' }

export class ApiError extends Error {
  constructor(public readonly status: number, public readonly code?: string) {
    super('Request failed (' + status + ')')
    this.name = 'ApiError'
  }
}

export function jsonBody(value: unknown): RequestInit {
  return { headers: jsonHeaders, body: JSON.stringify(value) }
}

export async function assertOk(response: Response): Promise<void> {
  if (response.ok) return

  const body: unknown = await response.json().catch(() => undefined)
  const code = typeof body === 'object' && body !== null && 'code' in body ? body.code : undefined
  throw new ApiError(response.status, typeof code === 'string' ? code : undefined)
}

export async function readJson<T>(response: Response): Promise<T> {
  await assertOk(response)
  return response.json() as Promise<T>
}
