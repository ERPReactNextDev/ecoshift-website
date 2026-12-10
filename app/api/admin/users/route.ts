import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, supabaseAdmin } from '@/lib/supabase-server'
import { requireAdmin } from '@/lib/require-role'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }
const VALID_ROLES = ['customer', 'staff', 'admin', 'seo'] as const

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  try {
    // Fetch all profiles
    const { data: profiles, error } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, role, created_at')
      .order('created_at', { ascending: false })

    if (error) throw new Error(`Failed to load profiles: ${error.message}`)

    // Fetch auth users to get emails
    const { data: { users }, error: authError } = await supabaseAdmin.auth.admin.listUsers()
    if (authError) throw new Error(`Failed to load auth users: ${authError.message}`)

    // Map emails to profiles
    const emailMap = new Map(users.map(u => [u.id, u.email]))

    const usersWithEmail = (profiles || []).map(p => ({
      id: p.id,
      fullName: p.full_name,
      email: emailMap.get(p.id) || 'Unknown',
      role: p.role,
      createdAt: p.created_at,
    }))

    return NextResponse.json({ users: usersWithEmail }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/users GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load users' }, { status: 500, headers: NO_STORE })
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }

  const body = await request.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''
  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : ''
  const role = body?.role

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400, headers: NO_STORE })
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400, headers: NO_STORE })
  }
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400, headers: NO_STORE })
  }

  try {
    // Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName || email },
    })

    if (authError) throw new Error(`Failed to create user: ${authError.message}`)

    const userId = authData.user.id

    // Create profile
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: userId,
        full_name: fullName || email,
        role,
        created_at: new Date().toISOString(),
      })

    if (profileError) {
      // Rollback: delete auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(userId)
      throw new Error(`Failed to create profile: ${profileError.message}`)
    }

    return NextResponse.json({ success: true, userId }, { status: 201, headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/users POST]', err)
    return NextResponse.json({ error: err?.message || 'Failed to create user' }, { status: 500, headers: NO_STORE })
  }
}
