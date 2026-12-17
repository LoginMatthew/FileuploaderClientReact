import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Eye, EyeOff, FileStack, FolderOpen, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Brand } from '../../shared/ui/brand'
import { useNotify } from '../../shared/ui/notifications'
import { messageForError } from '../../shared/api/errors'
import type { TranslationKey } from '../../shared/i18n/translations'
import { PreferenceControls } from '../../shared/preferences/preference-controls'
import { usePreferences } from '../../shared/preferences/preferences'
import { sessionClient } from './session-client'

export function SignInPage() {
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<TranslationKey | null>(null)
  const { t } = usePreferences()
  const notify = useNotify()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setError(null)

    try {
      await sessionClient.signIn({ userName: userName.trim(), password })
      notify('success', 'signedIn')
    } catch (failure) {
      const message = messageForError(failure, 'errorSignIn')
      setError(message)
      notify('error', message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="sign-in">
      <section className="sign-in__intro">
        <Brand />
        <div className="sign-in__intro-content">
          <div className="sign-in-art" aria-hidden="true"><div className="art-ring" /><FileStack className="art-file" /><FolderOpen className="art-folder" /></div>
          <div><h2>{t('signInLibrary')}</h2><p>{t('signInLibraryDescription')}</p></div>
        </div>
        <span className="sign-in__access"><ShieldCheck size={17} aria-hidden="true" />{t('accountAccess')}</span>
      </section>
      <section className="sign-in__form-panel">
        <div className="sign-in__preferences"><PreferenceControls /></div>
        <div className="sign-in__form-content">
          <span className="sign-in__lock"><LockKeyhole size={22} aria-hidden="true" /></span>
          <h1>{t('login')}</h1>
          <p>{t('signInDescription')}</p>
          <form onSubmit={event => void submit(event)} className="sign-in__form">
            <label>{t('userName')}<input name="username" value={userName} onChange={event => setUserName(event.target.value)}
              autoComplete="username" required maxLength={100} disabled={submitting} /></label>
            <label htmlFor="login-password">{t('password')}</label>
            <div className="password-field">
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} required maxLength={512}
                autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} disabled={submitting} />
              <button type="button" className="icon-button" aria-label={t(showPassword ? 'hidePassword' : 'showPassword')} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
              </button>
            </div>
            {error && <p className="inline-error" role="alert">{t(error)}</p>}
            <button type="submit" className="button button--primary" disabled={submitting || !userName.trim() || !password}>
              {t(submitting ? 'signingIn' : 'login')}<ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
          <Link className="text-link sign-in__about" to="/about">{t('about')}</Link>
        </div>
      </section>
    </main>
  )
}
