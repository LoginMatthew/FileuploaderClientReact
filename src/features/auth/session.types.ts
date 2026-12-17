export type Role = 'Guest' | 'User' | 'Administrator'

export interface Session {
  token: string
  expiresAt: string
  id: number
  userName: string
  role: Role
}

export interface Credentials {
  userName: string
  password: string
}

export function canUpload(role: Role): boolean {
  return role === 'User' || role === 'Administrator'
}
