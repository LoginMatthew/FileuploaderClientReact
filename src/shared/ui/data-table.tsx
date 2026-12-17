import type { FormEvent, ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../preferences/preferences'
import type { TranslationKey } from '../i18n/translations'

export interface TableQuery<Column extends string> {
  page: number
  search: string
  sortBy: Column
  descending: boolean
}

export function useTableQuery<Column extends string>(sortBy: Column, descending = false) {
  const [query, setQuery] = useState<TableQuery<Column>>({ page: 0, search: '', sortBy, descending })

  return {
    query,
    setPage: (page: number) => setQuery(previous => ({ ...previous, page })),
    search: (search: string) => setQuery(previous => ({ ...previous, page: 0, search: search.trim() })),
    sort: (column: Column) => setQuery(previous => ({
      ...previous, page: 0, sortBy: column, descending: previous.sortBy === column ? !previous.descending : false,
    })),
  }
}

export function SearchForm({ label, onSearch, children }: { label: TranslationKey; onSearch: (value: string) => void; children?: ReactNode }) {
  const { t } = usePreferences()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('search')
    onSearch(typeof value === 'string' ? value : '')
  }

  return (
    <form className="directory-tools" role="search" onSubmit={submit}>
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">{t(label)}</span>
        <input name="search" type="search" maxLength={150} placeholder={t(label)} />
      </label>
      <button className="button button--secondary" type="submit">{t('search')}</button>
      {children}
    </form>
  )
}

export function SortHeading<Column extends string>({ column, label, query, onSort }: {
  column: Column; label: TranslationKey; query: TableQuery<Column>; onSort: (column: Column) => void
}) {
  const { t } = usePreferences()
  const direction = column === query.sortBy ? (query.descending ? 'descending' : 'ascending') : undefined
  return (
    <th scope="col" aria-sort={direction}>
      <button className="sort-heading" type="button" onClick={() => onSort(column)}>
        {t(label)} <span aria-hidden="true">{direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}</span>
      </button>
    </th>
  )
}

export function TablePagination({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  const { t } = usePreferences()
  if (total <= 1 && page === 0) return null

  return (
    <nav className="pagination" aria-label={t('paginationLabel')}>
      <span>{t({ key: 'currentPage', values: { page: page + 1, total: Math.max(total, page + 1) } })}</span>
      <button className="icon-button" type="button" aria-label={t('previousPage')} disabled={page === 0} onClick={() => onPage(page - 1)}><ChevronLeft size={18} /></button>
      <button className="icon-button" type="button" aria-label={t('nextPage')} disabled={page + 1 >= total} onClick={() => onPage(page + 1)}><ChevronRight size={18} /></button>
    </nav>
  )
}
