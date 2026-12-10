import { NextResponse } from 'next/server'
import { createSupabaseServerClient, supabaseAdmin } from '@/lib/supabase-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function requireStaff(): Promise<boolean> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'staff' || profile?.role === 'admin'
}

const NO_STORE = { 'Cache-Control': 'no-store' }

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('ecoshift_website_careers')
      .select('id, first_name, last_name, email, phone, bio, resume, position, created_at')
      .order('created_at', { ascending: false })

    if (error) throw new Error(`Failed to load applications: ${error.message}`)

    const applications = (data || []).map(row => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phone: row.phone,
      bio: row.bio,
      resume: row.resume,
      position: row.position,
      createdAt: row.created_at,
    }))

    return NextResponse.json({ applications }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/job-applications GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load applications' }, { status: 500, headers: NO_STORE })
  }
}
