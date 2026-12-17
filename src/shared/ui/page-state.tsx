import type { ReactNode } from 'react'
import { AlertCircle, FolderOpen, LoaderCircle } from 'lucide-react'
import type { TranslationKey } from '../i18n/translations'
import { usePreferences } from '../preferences/preferences'

export function LoadingState({ label = 'loading' }: { label?: TranslationKey }) {
  const { t } = usePreferences()

  return <div className="state" role="status"><LoaderCircle className="spinner" size={22} />{t(label)}</div>
}

export function ErrorState({ message, onRetry }: { message: TranslationKey; onRetry?: () => void }) {
  const { t } = usePreferences()

  return (
    <div className="state state--error" role="alert">
      <AlertCircle size={21} aria-hidden="true" />
      <p>{t(message)}</p>
      {onRetry && <button className="button button--secondary" type="button" onClick={onRetry}>{t('retry')}</button>}
    </div>
  )
}

export function EmptyState({ title, children }: { title: TranslationKey; children?: ReactNode }) {
  const { t } = usePreferences()

  return (
    <div className="state state--empty">
      <span className="state-icon"><FolderOpen size={23} aria-hidden="true" /></span>
      <strong>{t(title)}</strong>
      {children}
    </div>
  )
}
