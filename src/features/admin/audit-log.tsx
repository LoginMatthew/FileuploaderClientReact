import { useQuery } from '@tanstack/react-query'
import { messageForError } from '../../shared/api/errors'
import { isTranslationKey, translationKeys } from '../../shared/i18n/translations'
import { usePreferences } from '../../shared/preferences/preferences'
import { SearchForm, SortHeading, TablePagination, useTableQuery } from '../../shared/ui/data-table'
import { EmptyState, ErrorState, LoadingState } from '../../shared/ui/page-state'
import { formatFileDate } from '../files/file-format'
import { getAudit } from './admin-api'
import type { AuditColumn } from './admin.types'

const actionKeys = translationKeys.filter(key => key.includes('.'))
const columns = { time: 'time', actor: 'actor', action: 'actions', target: 'target', files: 'fileCount' } as const

export function AuditLog({ accountId }: { accountId: number }) {
  const { language, t } = usePreferences()
  const table = useTableQuery<AuditColumn>('time', true)
  const term = table.query.search.toLocaleLowerCase(language)
  const actions = term ? actionKeys.filter(key => t(key).toLocaleLowerCase(language).includes(term)) : []
  const number = new Intl.NumberFormat(language)
  const result = useQuery({
    queryKey: ['audit', accountId, table.query, actions],
    queryFn: ({ signal }) => getAudit(table.query, actions, signal),
  })

  return (
    <section className="surface" aria-labelledby="audit-heading">
      <header className="surface-heading">
        <h2 id="audit-heading">{t('audit')}</h2>
        <button className="button button--secondary" type="button" disabled={result.isFetching}
          onClick={() => void result.refetch()}>{t('refreshAudit')}</button>
      </header>
      <SearchForm label="searchAudit" onSearch={table.search} />
      {result.isPending && <LoadingState />}
      {result.isError && <ErrorState message={messageForError(result.error, 'errorAuditLoad')} onRetry={() => void result.refetch()} />}
      {result.data && <>
        {result.data.listOfData.length === 0 ? <EmptyState title="auditEmpty" /> : <div className="directory-table-wrap">
          <table className="directory-table"><thead><tr>
            {(Object.keys(columns) as AuditColumn[]).map(column => (
              <SortHeading key={column} column={column} label={columns[column]} query={table.query} onSort={table.sort} />
            ))}
          </tr></thead><tbody>
            {result.data.listOfData.map(entry => (
              <tr key={entry.id}>
                <td>{formatFileDate(entry.occurredAt, language, true)}</td><td>{entry.actorName ?? '—'}</td>
                <td>{isTranslationKey(entry.action) ? t(entry.action) : entry.action}</td>
                <td>{entry.target ?? '—'}</td><td>{number.format(entry.fileCount)}</td>
              </tr>
            ))}
          </tbody></table>
        </div>}
        <TablePagination page={table.query.page} total={result.data.summary.totalPages} onPage={table.setPage} />
      </>}
    </section>
  )
}
