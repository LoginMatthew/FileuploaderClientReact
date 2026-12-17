import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { messageForError } from '../../shared/api/errors'
import { usePreferences } from '../../shared/preferences/preferences'
import { SearchForm, SortHeading, TablePagination, useTableQuery } from '../../shared/ui/data-table'
import { EmptyState, ErrorState, LoadingState } from '../../shared/ui/page-state'
import type { Session } from '../auth/session.types'
import { formatFileDate } from '../files/file-format'
import { actionsForUser, roles, roleLabels } from './user.types'
import type { DirectoryUser, UserAction, UserColumn, UserFilter } from './user.types'
import { actionLabels, UserActionDialog } from './user-action-dialog'
import { listUsers } from './users-api'

export function UsersPage({ session }: { session: Session }) {
  const { language, t } = usePreferences()
  const admin = session.role === 'Administrator'
  const table = useTableQuery<UserColumn>('name')
  const [filter, setFilter] = useState<UserFilter>('all')
  const [deleted, setDeleted] = useState(false)
  const [selected, setSelected] = useState<{ action: UserAction; user: DirectoryUser } | null>(null)
  const queryClient = useQueryClient()
  const entries = useQuery({
    queryKey: ['users', session.id, table.query, filter, deleted],
    queryFn: ({ signal }) => listUsers(table.query, filter, deleted, signal),
  })

  function saved() {
    setSelected(null)
    table.setPage(0)
    void queryClient.invalidateQueries({ queryKey: ['users', session.id] })
    void queryClient.invalidateQueries({ queryKey: ['audit', session.id] })
  }

  return <>
    <header className="page-heading"><h1>{t('users')}</h1></header>
    <section className="surface" aria-label={t('users')}>
      <SearchForm label="searchUsers" onSearch={table.search}>
        {admin && <>
          <label className="directory-choice">{t('role')} <select value={filter} onChange={event => {
            const value = event.target.value
            setFilter(value === 'Pending' ? value : roles.find(role => role === value) ?? 'all')
            table.setPage(0)
          }}>
            <option value="all">{t('all')}</option>
            <option value="Pending">{t('pending')}</option>
            {roles.map(role => <option key={role} value={role}>{t(roleLabels[role])}</option>)}
          </select></label>
          <label className="directory-choice"><input type="checkbox" checked={deleted} onChange={event => {
            setDeleted(event.target.checked)
            table.setPage(0)
          }} />{t('showDeleted')}</label>
        </>}
      </SearchForm>
      {entries.isPending && <LoadingState />}
      {entries.isError && <ErrorState message={messageForError(entries.error, 'errorUsersLoad')} onRetry={() => void entries.refetch()} />}
      {entries.data && <>
        {entries.data.listOfData.length === 0 ? <EmptyState title="noResults" /> : <div className="directory-table-wrap">
          <table className="directory-table">
            <thead><tr>
              <SortHeading column="name" label="userName" query={table.query} onSort={table.sort} />
              {admin ? <>
                <SortHeading column="role" label="role" query={table.query} onSort={table.sort} />
                <SortHeading column="status" label="status" query={table.query} onSort={table.sort} />
                <SortHeading column="updated" label="updatedAt" query={table.query} onSort={table.sort} />
                <th scope="col">{t('actions')}</th>
              </> : <><th scope="col">{t('role')}</th><th scope="col">{t('status')}</th></>}
            </tr></thead>
            <tbody>{entries.data.listOfData.map(user => (
              <tr key={user.id}>
                <th scope="row">{user.displayName || user.userName}
                  {user.displayName && <small className="directory-subtitle">{user.userName}</small>}
                </th>
                <td>{user.roles ? t(roleLabels[user.roles]) : '—'}</td>
                <td>{user.deletedAt ? t('deletedRecords') : user.isApproved === null ? '—' : t(user.isApproved ? 'approved' : 'pending')}</td>
                {admin && <>
                  <td>{formatFileDate(user.updatedAt, language)}</td>
                  <td><div className="admin-actions">{actionsForUser(session, user).map(action => (
                    <button className="button button--secondary button--compact" type="button" key={action}
                      onClick={() => setSelected({ action, user })}>{t(actionLabels[action])}</button>
                  ))}</div></td>
                </>}
              </tr>
            ))}</tbody>
          </table>
        </div>}
        <TablePagination page={table.query.page} total={entries.data.summary.totalPages} onPage={table.setPage} />
      </>}
    </section>
    {selected && <UserActionDialog {...selected} ownAccount={selected.user.id === session.id}
      onClose={() => setSelected(null)} onSaved={saved} />}
  </>
}
