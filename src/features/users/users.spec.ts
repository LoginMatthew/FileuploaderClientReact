import { describe, expect, it } from 'vitest'
import type { Session } from '../auth/session.types'
import { actionsForUser } from './user.types'
import type { DirectoryUser } from './user.types'

const admin: Session = { id: 1, role: 'Administrator', token: '', userName: 'admin', expiresAt: '' }
const pending: DirectoryUser = { id: 2, userName: 'demo', displayName: null, isApproved: false, roles: 'Guest', createdAt: null, updatedAt: null, deletedAt: null }

describe('account directory controls', () => {
  it('shows only permitted actions by role and account state', () => {
    expect(actionsForUser({ ...admin, role: 'User' }, pending)).toEqual([])
    expect(actionsForUser(admin, pending)).toEqual(['approve', 'edit', 'delete'])
    expect(actionsForUser(admin, { ...pending, deletedAt: '2026-01-01' })).toEqual(['restore'])
    expect(actionsForUser(admin, { ...pending, id: admin.id, isApproved: true })).toEqual(['edit'])
  })
})
