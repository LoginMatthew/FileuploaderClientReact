import { describe, expect, it, vi } from 'vitest'
import { createSessionClient } from './session-client'

function session(token: string) {
  return { token, expiresAt: new Date(Date.now() + 60_000).toISOString(), id: 1, userName: 'demo', role: 'User' }
}

describe('session client', () => {
  it('coalesces concurrent restoration requests and keeps the token in memory', async () => {
    const transport = vi.fn(async () => Response.json(session('restored')))
    const client = createSessionClient(transport)
    const [first, second] = await Promise.all([client.restore(), client.restore()])

    expect(first?.token).toBe('restored')
    expect(second).toEqual(first)
    expect(transport).toHaveBeenCalledOnce()
    expect(transport).toHaveBeenCalledWith('/api/Token/refresh', expect.objectContaining({ credentials: 'same-origin' }))
  })

  it('renews a rejected token once and resends the original request', async () => {
    const transport = vi.fn(async (path: string, init?: RequestInit) => {
      if (path === '/api/User/login') return Response.json(session('initial'))
      if (path === '/api/Token/refresh') return Response.json(session('renewed'))
      const token = new Headers(init?.headers).get('Authorization')
      return token === 'Bearer renewed' ? Response.json([]) : new Response(null, { status: 401 })
    })
    const client = createSessionClient(transport)
    await client.signIn({ userName: 'demo', password: 'fixture' })

    const response = await client.request('/api/File', { method: 'GET' })

    expect(response.ok).toBe(true)
    expect(transport.mock.calls.map(([path]) => path)).toEqual([
      '/api/User/login', '/api/File', '/api/Token/refresh', '/api/File',
    ])
  })

  it('does not restore the session again after signing out', async () => {
    const transport = vi.fn(async (path: string) => path === '/api/Token/revoke'
      ? new Response(null, { status: 204 })
      : Response.json(session('active')))
    const client = createSessionClient(transport)
    await client.restore()

    await client.signOut()

    expect(client.snapshot()).toBeNull()
    await expect(client.request('/api/File')).rejects.toMatchObject({ status: 401 })
    expect(transport.mock.calls.map(([path]) => path)).toEqual(['/api/Token/refresh', '/api/Token/revoke'])
  })

  it('does not retry a request after the active account changes', async () => {
    let finishRequest!: (response: Response) => void
    const response = new Promise<Response>(resolve => { finishRequest = resolve })
    const transport = vi.fn(async (path: string) => {
      if (path === '/api/User/login') return Response.json(session('active'))
      if (path === '/api/Token/revoke') return new Response(null, { status: 204 })
      return response
    })
    const client = createSessionClient(transport)
    await client.signIn({ userName: 'demo', password: 'fixture' })

    const request = client.request('/api/File')
    const aborted = expect(request).rejects.toMatchObject({ name: 'AbortError' })
    await Promise.resolve()
    await client.signOut()
    await client.signIn({ userName: 'other', password: 'fixture' })
    finishRequest(new Response(null, { status: 401 }))
    await aborted

    expect(transport.mock.calls.filter(([path]) => path === '/api/File')).toHaveLength(1)
  })
})
