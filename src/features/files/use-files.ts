import { useQuery } from '@tanstack/react-query'
import type { FileQuery } from './file.types'
import { listFiles } from './files-api'

export function useFiles(accountId: number, query: FileQuery) {
  return useQuery({
    queryKey: ['files', accountId, query],
    queryFn: ({ signal }) => listFiles(query, signal),
    staleTime: 5000,
  })
}
