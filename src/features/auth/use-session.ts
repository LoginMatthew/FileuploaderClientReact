import { useSyncExternalStore } from 'react'
import { sessionClient } from './session-client'

export function useSession() {
  return useSyncExternalStore(sessionClient.subscribe, sessionClient.snapshot)
}
