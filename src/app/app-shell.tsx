import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { ChevronRight, FolderOpen, Info, LayoutDashboard, LogOut, Menu, Settings, Upload, Users, X } from 'lucide-react'
import { sessionClient } from '../features/auth/session-client'
import { canUpload } from '../features/auth/session.types'
import type { Session } from '../features/auth/session.types'
import { Brand } from '../shared/ui/brand'
import { PreferenceControls } from '../shared/preferences/preference-controls'
import { usePreferences } from '../shared/preferences/preferences'
import { useNotify } from '../shared/ui/notifications'

import { roleLabels } from '../features/users/user.types'

const navItems = [
  { to: '/', label: 'overview', Icon: LayoutDashboard },
  { to: '/files', label: 'fileLibrary', Icon: FolderOpen },
  { to: '/upload', label: 'upload', Icon: Upload },
  { to: '/users', label: 'users', Icon: Users },
  { to: '/settings', label: 'settings', Icon: Settings },
  { to: '/about', label: 'about', Icon: Info },
] as const

export function AppShell({ session }: { session: Session }) {
  const notify = useNotify()
  const { t } = usePreferences()
  const queryClient = useQueryClient()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const visibleItems = navItems.filter(item => (item.to !== '/upload' || canUpload(session.role))
    && (item.to !== '/settings' || session.role === 'Administrator'))
  const page = visibleItems.find(item => item.to === location.pathname)?.label ?? 'workspace'

  async function signOut() {
    try {
      await sessionClient.signOut()
      notify('success', 'signedOut')
    } catch {
      notify('error', 'errorSignOut')
    } finally {
      queryClient.clear()
    }
  }

  return (
    <div className={'workspace' + (menuOpen ? ' workspace--menu-open' : '')}>
      <a className="skip-link" href="#main-content">{t('skipToContent')}</a>
      <aside className="sidebar" id="workspace-menu">
        <Link className="sidebar__brand" to="/" onClick={() => setMenuOpen(false)}><Brand /></Link>
        <nav className="sidebar__nav" aria-label={t('workspace')}>
          {visibleItems.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end onClick={() => setMenuOpen(false)}>
              <Icon size={20} strokeWidth={1.8} aria-hidden="true" /><span>{t(label)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__foot">
          <div className="account">
            <span className="avatar" aria-hidden="true">{Array.from(session.userName)[0]?.toUpperCase() ?? '?'}</span>
            <span><strong title={session.userName}>{session.userName}</strong><small>{t(roleLabels[session.role])}</small></span>
          </div>
          <button className="sidebar__logout" type="button" onClick={() => void signOut()}><LogOut size={18} aria-hidden="true" />{t('logout')}</button>
        </div>
      </aside>

      <div className="workspace__body">
        <header className="topbar">
          <Link to="/" className="topbar__brand" aria-label={t('brandHome')}><Brand /></Link>
          <nav className="breadcrumb" aria-label={t('breadcrumb')}><Link to="/">{t('workspace')}</Link><ChevronRight size={15} aria-hidden="true" /><span aria-current="page">{t(page)}</span></nav>
          <div className="topbar-actions">
            <PreferenceControls />
            <button type="button" className="icon-button mobile-menu" aria-label={t(menuOpen ? 'closeMenu' : 'openMenu')}
              aria-expanded={menuOpen} aria-controls="workspace-menu" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </header>
        <main className="workspace-content" id="main-content"><Outlet /></main>
      </div>
    </div>
  )
}
