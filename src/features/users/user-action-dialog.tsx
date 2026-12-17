import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { messageForError } from '../../shared/api/errors'
import type { TranslationKey } from '../../shared/i18n/translations'
import { usePreferences } from '../../shared/preferences/preferences'
import { useNotify } from '../../shared/ui/notifications'
import type { Role } from '../auth/session.types'
import { roles, roleLabels } from './user.types'
import type { DirectoryUser, UserAction } from './user.types'
import { changeUser } from './users-api'

export const actionLabels = { approve: 'approve', edit: 'edit', delete: 'remove', restore: 'restore' } as const
const successLabels = { approve: 'userApproved', edit: 'userUpdated', delete: 'userDeleted', restore: 'userRestored' } as const
const errorLabels = { approve: 'errorUserApprove', edit: 'errorUserUpdate', delete: 'errorUserDelete', restore: 'errorUserRestore' } as const
const descriptions = { approve: 'confirmApproveAccount', delete: 'confirmDeleteAccount', restore: 'confirmRestoreAccount' } as const

export function UserActionDialog({ action, user, ownAccount, onClose, onSaved }: {
  action: UserAction; user: DirectoryUser; ownAccount: boolean; onClose: () => void; onSaved: () => void
}) {
  const { t } = usePreferences()
  const notify = useNotify()
  const dialog = useRef<HTMLDialogElement>(null)
  const submitting = useRef(false)
  const [role, setRole] = useState<Role | ''>(user.roles ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<TranslationKey | null>(null)
  const [busy, setBusy] = useState(false)
  const roleChanged = !ownAccount && role !== '' && role !== user.roles

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => { if (element?.open) element.close() }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || (action === 'edit' && !roleChanged && !password)) return

    submitting.current = true
    setBusy(true)
    setError(null)
    try {
      await changeUser(user.id, action, action === 'edit'
        ? { role: roleChanged ? role as Role : null, newPassword: password || undefined }
        : undefined)
      setPassword('')
      notify('success', successLabels[action])
      onSaved()
    } catch (failure) {
      const key = messageForError(failure, errorLabels[action])
      setError(key)
      notify('error', key)
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} className="account-dialog" aria-labelledby="account-dialog-title" onCancel={event => {
      event.preventDefault()
      if (!busy) onClose()
    }}>
      <form className="admin-form" onSubmit={event => void submit(event)}>
        <h2 id="account-dialog-title">{t(actionLabels[action])} · {user.userName}</h2>
        {action === 'edit' ? <>
          <label>{t('role')}<select value={role} disabled={ownAccount || busy} onChange={event => {
            const next = roles.find(option => option === event.target.value)
            if (next) setRole(next)
          }}>
            {role === '' && <option value="">—</option>}
            {roles.map(option => <option key={option} value={option}>{t(roleLabels[option])}</option>)}
          </select></label>
          <label>{t('changePassword')} {t('optional')}<input type="password" autoComplete="new-password" value={password}
            minLength={8} maxLength={128} disabled={busy} onChange={event => setPassword(event.target.value)} />
            <small>{t('passwordLength')}</small></label>
        </> : <p>{t(descriptions[action])}</p>}
        {error && <p className="inline-error" role="alert">{t(error)}</p>}
        <div className="admin-actions">
          <button type="button" className="button button--secondary" disabled={busy} onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className={'button ' + (action === 'delete' ? 'button--danger' : 'button--primary')}
            disabled={busy || (action === 'edit' && !roleChanged && !password)}>
            {t(busy ? 'saving' : action === 'edit' ? 'save' : actionLabels[action])}
          </button>
        </div>
      </form>
    </dialog>
  )
}
