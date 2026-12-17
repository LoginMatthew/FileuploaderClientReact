import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useMatch } from 'react-router'
import { AboutPage, PublicAboutPage } from '../features/about/about-page'
import { sessionClient } from '../features/auth/session-client'
import { canUpload } from '../features/auth/session.types'
import { SignInPage } from '../features/auth/sign-in-page'
import { useSession } from '../features/auth/use-session'
import { LibraryPage } from '../features/files/library-page'
import { OverviewPage } from '../features/overview/overview-page'
import { UploadPage } from '../features/upload/upload-page'
import { messageForError } from '../shared/api/errors'
import { ErrorState, LoadingState } from '../shared/ui/page-state'
import type { TranslationKey } from '../shared/i18n/translations'
import { AdminPage } from '../features/admin/admin-page'
import { UsersPage } from '../features/users/users-page'
import { AppShell } from './app-shell'

export function App() {
  return (
    <div className="app-frame">
      <AppRoutes />
      <footer className="app-footer"><small>© LoginMatthew-sama 2026</small></footer>
    </div>
  )
}

function AppRoutes() {
  const session = useSession()
  const aboutRoute = useMatch('/about')
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<{ loading: boolean; error?: TranslationKey }>({ loading: true })

  useEffect(() => {
    let active = true
    void sessionClient.restore().then(
      () => { if (active) setStatus({ loading: false }) },
      error => { if (active) setStatus({ loading: false, error: messageForError(error, 'errorRestoreSession') }) },
    )
    return () => { active = false }
  }, [attempt])

  if (!session && aboutRoute) return <PublicAboutPage />

  if (status.loading) return <main className="centered-page"><LoadingState label="checkingSession" /></main>
  if (status.error) {
    return <main className="centered-page"><ErrorState message={status.error} onRetry={() => {
      setStatus({ loading: true })
      setAttempt(current => current + 1)
    }} /></main>
  }

  if (!session) {
    return <Routes><Route path="/login" element={<SignInPage />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>
  }

  const uploadAllowed = canUpload(session.role)
  return (
    <Routes>
      <Route element={<AppShell session={session} />}>
        <Route index element={<OverviewPage session={session} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/users" element={<UsersPage key={session.id} session={session} />} />
        <Route path="/settings" element={session.role === 'Administrator' ? <AdminPage key={session.id} accountId={session.id} /> : <Navigate to="/" replace />} />
        <Route path="/files" element={<LibraryPage key={session.id} accountId={session.id} uploadAllowed={uploadAllowed} />} />
        <Route path="/upload" element={uploadAllowed ? <UploadPage key={session.id} accountId={session.id} /> : <Navigate to="/files" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
