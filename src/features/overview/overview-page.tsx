import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { ArrowDownToLine, ArrowRight, Bell, FileImage, FileText, HardDrive, Layers3, Upload } from 'lucide-react'
import { messageForError } from '../../shared/api/errors'
import { readJson } from '../../shared/api/http'
import { usePreferences } from '../../shared/preferences/preferences'
import { EmptyState, ErrorState, LoadingState } from '../../shared/ui/page-state'
import { sessionClient } from '../auth/session-client'
import type { Session } from '../auth/session.types'
import { canUpload } from '../auth/session.types'
import { FileTable } from '../files/file-items'
import type { FileQuery } from '../files/file.types'
import { useFiles } from '../files/use-files'
import { getUploadLimits } from '../upload/upload-api'

const recentQuery: FileQuery = { page: 0, pageSize: 5, category: 'all', search: '', sortBy: 'created', descending: true }

export function OverviewPage({ session }: { session: Session }) {
  const { language, t } = usePreferences()
  const number = new Intl.NumberFormat(language)
  const recent = useFiles(session.id, recentQuery)
  const announcement = useQuery({
    queryKey: ['announcement', session.id],
    queryFn: async ({ signal }) => {
      const result = await sessionClient.request('/api/System/announcement', { signal })
      return readJson<{ message: string }>(result)
    },
    staleTime: 30_000,
  })
  const uploadAllowed = canUpload(session.role)
  const limits = useQuery({
    queryKey: ['upload-limits', session.id],
    queryFn: ({ signal }) => getUploadLimits(signal),
    enabled: uploadAllowed,
  })
  const count = recent.data?.summary.totalCount

  return (
    <>
      <header className="page-heading"><div><h1>{t('overview')}</h1><p>{t('overviewDescription')}</p></div></header>
      {announcement.data?.message && <aside className="announcement"><Bell size={20} aria-hidden="true" /><p>{announcement.data.message}</p></aside>}
      <section className="overview-hero">
        <div className="overview-hero__content">
          <h2>{t('workspaceOverviewTitle')}</h2>
          <p>{t('workspaceOverviewDescription')}</p>
          <div className="hero-actions">
            {uploadAllowed && <Link className="button button--primary" to="/upload"><Upload size={18} aria-hidden="true" />{t('uploadFiles')}</Link>}
            <Link className="button button--hero" to="/files">{t('browseLibrary')} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="overview-art" aria-hidden="true">
          <div className="overview-art__ring" />
          <div className="overview-art__sheet overview-art__sheet--back"><FileImage size={44} strokeWidth={1.4} /></div>
          <div className="overview-art__sheet overview-art__sheet--front"><FileText size={47} strokeWidth={1.5} /></div>
          <div className="overview-art__download"><ArrowDownToLine size={22} strokeWidth={1.7} /></div>
        </div>
      </section>
      <div className="overview-grid">
        <section className="surface recent-panel" aria-labelledby="recent-heading">
          <header className="surface-heading">
            <div><h2 id="recent-heading">{t('recentFiles')}</h2><p>{t('recentDescription')}</p></div>
            <Link className="text-link" to="/files">{t('viewAll')} <ArrowRight size={16} aria-hidden="true" /></Link>
          </header>
          {recent.isPending && <LoadingState label="loadingRecent" />}
          {recent.isError && <ErrorState message={messageForError(recent.error, 'errorRecentFiles')} onRetry={() => void recent.refetch()} />}
          {recent.data && (recent.data.listOfData.length > 0
            ? <FileTable files={recent.data.listOfData} />
            : <EmptyState title="emptyLibrary">{uploadAllowed && <Link className="text-link" to="/upload">{t('uploadFirst')} <ArrowRight size={16} /></Link>}</EmptyState>)}
        </section>
        <aside className="overview-summary">
          <div className="surface metric">
            <span className="metric__icon"><Layers3 size={22} aria-hidden="true" /></span>
            <div><strong>{count === undefined ? '—' : number.format(count)}</strong><span>{t('accessibleFiles')}</span></div>
          </div>
          {limits.data && <div className="surface metric">
            <span className="metric__icon"><HardDrive size={22} aria-hidden="true" /></span>
            <div><strong>{number.format(limits.data.maxFileSizeMiB)} MiB</strong><span>{t('sizeLimitPerFile')}</span></div>
          </div>}
        </aside>
      </div>
    </>
  )
}
