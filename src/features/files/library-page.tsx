import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { ChevronLeft, ChevronRight, LayoutGrid, List, Search, Upload, X } from 'lucide-react'
import { messageForError } from '../../shared/api/errors'
import type { TranslationKey } from '../../shared/i18n/translations'
import { usePreferences } from '../../shared/preferences/preferences'
import { EmptyState, ErrorState, LoadingState } from '../../shared/ui/page-state'
import { FileCards, FileTable } from './file-items'
import type { FileCategory, FileQuery, FileSort } from './file.types'
import { useFiles } from './use-files'

const categories: ReadonlyArray<{ value: FileCategory; label: TranslationKey }> = [
  { value: 'all', label: 'allFiles' },
  { value: 'image', label: 'images' },
  { value: 'video', label: 'videos' },
  { value: 'audio', label: 'audio' },
]

const sorts: ReadonlyArray<{ value: FileSort; descending: boolean; label: TranslationKey }> = [
  { value: 'created', descending: true, label: 'newestFirst' },
  { value: 'created', descending: false, label: 'oldestFirst' },
  { value: 'name', descending: false, label: 'nameAscending' },
  { value: 'name', descending: true, label: 'nameDescending' },
  { value: 'uploader', descending: false, label: 'uploader' },
  { value: 'type', descending: false, label: 'fileType' },
  { value: 'visibility', descending: false, label: 'visibility' },
  { value: 'updated', descending: true, label: 'recentlyUpdated' },
]

const initialQuery: FileQuery = { page: 0, pageSize: 10, category: 'all', search: '', sortBy: 'created', descending: true }

export function LibraryPage({ accountId, uploadAllowed }: { accountId: number; uploadAllowed: boolean }) {
  const { t } = usePreferences()
  const [query, setQuery] = useState(initialQuery)
  const [input, setInput] = useState('')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const result = useFiles(accountId, query)
  const count = result.data?.summary.totalCount

  function updateQuery(update: Partial<FileQuery>) {
    setQuery(previous => ({ ...previous, page: 0, ...update }))
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateQuery({ search: input.trim() })
  }

  function resetSearch() {
    setInput('')
    updateQuery({ search: '' })
  }

  const pageCount = result.data?.summary.totalPages ?? 0

  return (
    <>
      <header className="page-heading">
        <div><h1>{t('fileLibrary')}</h1><p>{t('fileLibraryDescription')}</p></div>
        {uploadAllowed && <Link className="button button--primary" to="/upload"><Upload size={18} aria-hidden="true" />{t('uploadFiles')}</Link>}
      </header>
      <section className="surface" aria-label={t('fileLibrary')}>
        <div className="library-tools">
          <form className="search-form" role="search" onSubmit={search}>
            <label className="search-field">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">{t('searchFiles')}</span>
              <input value={input} onChange={event => setInput(event.target.value)} maxLength={150} placeholder={t('searchPlaceholder')} />
              {input && <button className="icon-button" type="button" aria-label={t('clearSearch')} onClick={resetSearch}><X size={16} aria-hidden="true" /></button>}
            </label>
            <button type="submit" className="button button--secondary">{t('search')}</button>
          </form>
          <div className="library-options">
            <label className="sr-only" htmlFor="file-sort">{t('sortFiles')}</label>
            <select id="file-sort" value={query.sortBy + ':' + query.descending} onChange={event => {
              const sort = sorts.find(option => option.value + ':' + option.descending === event.target.value)
              if (sort) updateQuery({ sortBy: sort.value, descending: sort.descending })
            }}>
              {sorts.map(sort => <option key={sort.value + ':' + sort.descending} value={sort.value + ':' + sort.descending}>{t(sort.label)}</option>)}
            </select>
            <div className="view-switch" role="group" aria-label={t('fileLayout')}>
              <button type="button" aria-label={t('listView')} aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={18} /></button>
              <button type="button" aria-label={t('gridView')} aria-pressed={view === 'grid'} onClick={() => setView('grid')}><LayoutGrid size={17} /></button>
            </div>
          </div>
        </div>
        <div className="category-bar">
          <div className="category-tabs" role="group" aria-label={t('fileTypes')}>
            {categories.map(category => <button key={category.value} type="button" aria-pressed={query.category === category.value}
              onClick={() => updateQuery({ category: category.value })}>{t(category.label)}</button>)}
          </div>
          {count !== undefined && <span className="result-count">{t({ key: count === 1 ? 'oneFile' : 'manyFiles', values: { count } })}</span>}
        </div>
        {result.isPending && <LoadingState label="loadingFiles" />}
        {result.isError && <ErrorState message={messageForError(result.error, 'errorFilesLoad')} onRetry={() => void result.refetch()} />}
        {result.data && (
          result.data.listOfData.length === 0
            ? <EmptyState title={query.search || query.category !== 'all' ? 'noMatchingFiles' : 'noAccessibleFiles'}>
              {query.search && <button className="button button--secondary" type="button" onClick={resetSearch}>{t('clearSearch')}</button>}
            </EmptyState>
            : view === 'list' ? <FileTable files={result.data.listOfData} /> : <FileCards files={result.data.listOfData} />
        )}
        {result.data && (pageCount > 1 || query.page > 0) && (
          <nav className="pagination" aria-label={t('filePages')}>
            <span>{t({ key: 'currentPage', values: { page: query.page + 1, total: Math.max(pageCount, query.page + 1) } })}</span>
            <button className="icon-button" type="button" aria-label={t('previousPage')} disabled={query.page === 0}
              onClick={() => updateQuery({ page: query.page - 1 })}><ChevronLeft size={18} /></button>
            <button className="icon-button" type="button" aria-label={t('nextPage')} disabled={query.page + 1 >= pageCount}
              onClick={() => updateQuery({ page: query.page + 1 })}><ChevronRight size={18} /></button>
          </nav>
        )}
      </section>
    </>
  )
}
