import { createSupabaseServerClient } from './supabase-server'
import { hasPermission, type Role } from './role-permissions'
import type { RolePermissions } from './role-permissions'

export async function requireRole(
  allowedRoles: Role[],
  permission?: keyof RolePermissions
): Promise<{ user: any; profile: any } | null> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('id', user.id)
    .single()

  if (!profile) return null

  // Check if user has one of the allowed roles
  if (!allowedRoles.includes(profile.role)) return null

  // Check permission if specified
  if (permission && !hasPermission(profile.role, permission)) return null

  return { user, profile }
}

export async function requireStaffOrSeo(permission?: keyof RolePermissions) {
  return requireRole(['staff', 'admin', 'seo'], permission)
}

export async function requireAdmin() {
  return requireRole(['admin'])
}
