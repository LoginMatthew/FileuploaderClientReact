import { useQuery } from '@tanstack/react-query'
import { messageForError } from '../../shared/api/errors'
import { usePreferences } from '../../shared/preferences/preferences'
import { ErrorState, LoadingState } from '../../shared/ui/page-state'
import { getSettings } from './admin-api'
import { AuditLog } from './audit-log'
import { SettingsForm } from './settings-form'

export function AdminPage({ accountId }: { accountId: number }) {
  const { t } = usePreferences()
  const settings = useQuery({
    queryKey: ['system-settings', accountId],
    queryFn: ({ signal }) => getSettings(signal),
    refetchOnWindowFocus: false,
  })

  return <>
    <header className="page-heading"><h1>{t('settings')}</h1></header>
    <div className="admin-stack">
      <section className="surface" aria-label={t('settings')}>
        {settings.isPending && <LoadingState />}
        {settings.isError && <ErrorState message={messageForError(settings.error, 'errorSettingsLoad')} onRetry={() => void settings.refetch()} />}
        {settings.data && <SettingsForm key={settings.data.updatedAt ?? 'initial'} accountId={accountId} settings={settings.data} />}
      </section>
      <AuditLog accountId={accountId} />
    </div>
  </>
}
