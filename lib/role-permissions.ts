import type { Profile } from './types'

export type Role = Profile['role']

export interface RolePermissions {
  dashboard: boolean
  quotations: boolean
  contact: boolean
  products: boolean
  blogs: boolean
  jobs: boolean
  emailConfig: boolean
  projects: boolean
  clients: boolean
  seo: boolean
  users: boolean
  announcements: boolean
}

export const ROLE_PERMISSIONS: Record<Role, RolePermissions> = {
  customer: {
    dashboard: false,
    quotations: false,
    contact: false,
    products: false,
    blogs: false,
    jobs: false,
    emailConfig: false,
    projects: false,
    clients: false,
    seo: false,
    users: false,
    announcements: false,
  },
  staff: {
    dashboard: true,
    quotations: true,
    contact: true,
    products: true,
    blogs: true,
    jobs: true,
    emailConfig: true,
    projects: true,
    clients: true,
    seo: true,
    users: false,
    announcements: true,
  },
  admin: {
    dashboard: true,
    quotations: true,
    contact: true,
    products: true,
    blogs: true,
    jobs: true,
    emailConfig: true,
    projects: true,
    clients: true,
    seo: true,
    users: true,
    announcements: true,
  },
  seo: {
    dashboard: true,
    quotations: false,
    contact: false,
    products: true,
    blogs: true,
    jobs: false,
    emailConfig: false,
    projects: true,
    clients: true,
    seo: true,
    users: false,
    announcements: true,
  },
}

export function hasPermission(role: Role, permission: keyof RolePermissions): boolean {
  return ROLE_PERMISSIONS[role]?.[permission] ?? false
}

export function getRolePermissions(role: Role): RolePermissions {
  return ROLE_PERMISSIONS[role] ?? ROLE_PERMISSIONS.customer
}
