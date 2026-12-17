import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import type { Message } from '../i18n/translations'
import { usePreferences } from '../preferences/preferences'

type NoticeKind = 'success' | 'error'
type ShowNotice = (kind: NoticeKind, message: Message) => void
type Notice = { id: string; kind: NoticeKind; message: Message }

const NotificationContext = createContext<ShowNotice | null>(null)

function Toast({ notice, dismiss }: { notice: Notice; dismiss: (id: string) => void }) {
  const { t } = usePreferences()
  useEffect(() => {
    const timeout = window.setTimeout(() => dismiss(notice.id), notice.kind === 'error' ? 8000 : 5000)
    return () => window.clearTimeout(timeout)
  }, [notice, dismiss])

  const Icon = notice.kind === 'success' ? CircleCheck : CircleAlert

  return (
    <div className={'toast toast--' + notice.kind}>
      <Icon size={20} aria-hidden="true" />
      <span role={notice.kind === 'error' ? 'alert' : 'status'}>{t(notice.message)}</span>
      <button className="icon-button" type="button" aria-label={t('dismissNotification')} onClick={() => dismiss(notice.id)}>
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  )
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { t } = usePreferences()
  const [notices, setNotices] = useState<Notice[]>([])
  const dismiss = useCallback((id: string) => {
    setNotices(previous => previous.filter(notice => notice.id !== id))
  }, [])
  const show = useCallback<ShowNotice>((kind, message) => {
    const notice = { id: crypto.randomUUID(), kind, message }
    setNotices(previous => [...previous.slice(-2), notice])
  }, [])

  return (
    <NotificationContext.Provider value={show}>
      {children}
      <div className="toasts" aria-label={t('notifications')}>
        {notices.map(notice => <Toast key={notice.id} notice={notice} dismiss={dismiss} />)}
      </div>
    </NotificationContext.Provider>
  )
}

export function useNotify(): ShowNotice {
  const show = useContext(NotificationContext)
  if (!show) throw new Error('NotificationProvider is missing')
  return show
}
