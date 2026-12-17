import type { Role, Session } from '../auth/session.types'

export interface DirectoryUser {
  id: number
  userName: string
  displayName: string | null
  roles: Role | null
  isApproved: boolean | null
  createdAt: string | null
  updatedAt: string | null
  deletedAt: string | null
}

export type UserColumn = 'name' | 'role' | 'status' | 'updated'
export type UserFilter = 'all' | 'Pending' | Role
export type UserAction = 'approve' | 'edit' | 'delete' | 'restore'

export const roles = ['Guest', 'User', 'Administrator'] as const
export const roleLabels = { Guest: 'guest', User: 'member', Administrator: 'administrator' } as const

export function actionsForUser(session: Session, user: DirectoryUser): UserAction[] {
  if (session.role !== 'Administrator') return []
  if (user.deletedAt) return ['restore']
  if (user.id === session.id) return ['edit']
  return user.isApproved === false ? ['approve', 'edit', 'delete'] : ['edit', 'delete']
}
