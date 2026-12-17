import { ApiError, assertOk, jsonBody, readJson } from '../../shared/api/http'
import type { Credentials, Session } from './session.types'

type Transport = (url: string, init?: RequestInit) => Promise<Response>
const cookieLock = 'fileuploader-session'
const requestTimeout = 15_000

function withCookieLock<T>(callback: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks
  return locks ? locks.request(cookieLock, callback) : callback()
}

export function createSessionClient(transport: Transport = fetch) {
  let session: Session | null = null
  let refreshRequest: Promise<Session | null> | undefined
  let revision = 0
  let restoreEnabled = true
  const listeners = new Set<() => void>()

  function setSession(next: Session | null) {
    if (session === next) return

    session = next
    listeners.forEach(listener => listener())
  }

  function post(path: string, payload: unknown) {
    return transport(path, {
      method: 'POST',
      credentials: 'same-origin',
      signal: AbortSignal.timeout(requestTimeout),
      ...jsonBody(payload),
    })
  }

  function refresh(rejectedToken?: string): Promise<Session | null> {
    if (session && session.token !== rejectedToken && Date.parse(session.expiresAt) > Date.now() + 5000) {
      return Promise.resolve(session)
    }

    if (!restoreEnabled) return Promise.resolve(null)
    if (refreshRequest) return refreshRequest

    const started = revision
    const pending = withCookieLock(async () => {
      if (started !== revision) return null

      const response = await post('/api/Token/refresh', {})
      const next = response.status === 401 ? null : await readJson<Session>(response)
      if (started === revision) setSession(next)
      return started === revision ? next : null
    }).finally(() => {
      if (refreshRequest === pending) refreshRequest = undefined
    })

    refreshRequest = pending
    return pending
  }

  return {
    snapshot: () => session,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    restore: () => refresh(),

    async signIn(credentials: Credentials): Promise<Session> {
      const started = ++revision
      restoreEnabled = false

      return withCookieLock(async () => {
        const response = await post('/api/User/login', credentials)
        const next = await readJson<Session>(response)
        if (started !== revision) throw new DOMException('Session changed', 'AbortError')

        restoreEnabled = true
        setSession(next)
        return next
      })
    },

    async signOut(): Promise<void> {
      ++revision
      restoreEnabled = false
      setSession(null)
      await withCookieLock(async () => {
        const response = await post('/api/Token/revoke', {})
        await assertOk(response)
      })
    },

    async request(path: string, options: RequestInit & { timeoutMs?: number } = {}): Promise<Response> {
      if (!path.startsWith('/api/')) throw new TypeError('Expected a same-origin API path')
      const { timeoutMs = requestTimeout, ...init } = options
      init.signal?.throwIfAborted()
      const started = revision

      const current = await refresh()
      if (!current) throw new ApiError(401)

      const deadline = AbortSignal.timeout(timeoutMs)
      const signal = init.signal ? AbortSignal.any([init.signal, deadline]) : deadline
      const ensureCurrentAccount = () => {
        signal.throwIfAborted()
        if (started !== revision) throw new DOMException('Session changed', 'AbortError')
      }
      const authorized = (token: string) => {
        ensureCurrentAccount()
        const headers = new Headers(init.headers)
        headers.set('Authorization', 'Bearer ' + token)
        return transport(path, { ...init, headers, signal, credentials: 'same-origin' })
      }

      const response = await authorized(current.token)
      ensureCurrentAccount()
      if (response.status !== 401) return response

      const renewed = await refresh(current.token)
      if (!renewed) throw new ApiError(401)
      return authorized(renewed.token)
    },
  }
}

export const sessionClient = createSessionClient()
