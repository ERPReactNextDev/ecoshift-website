import { NextRequest, NextResponse } from 'next/server'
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
      .from('email_configurations')
      .select('id, hr_email, created_at, updated_at')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single()
    if (error) {
      if (error.code === 'PGRST116') {
        // No config yet, return null/empty
        return NextResponse.json({ config: null }, { headers: NO_STORE })
      }
      throw new Error(`Failed to load email config: ${error.message}`)
    }
    return NextResponse.json({ config: data }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/email-config GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load email config' }, { status: 500, headers: NO_STORE })
  }
}

export async function PUT(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const body = await request.json().catch(() => null)
  const hrEmail = typeof body?.hrEmail === 'string' ? body.hrEmail.trim() : ''
  if (!hrEmail) {
    return NextResponse.json({ error: 'HR email is required' }, { status: 400, headers: NO_STORE })
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(hrEmail)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400, headers: NO_STORE })
  }

  try {
    // Check if config exists
    const { data: existing } = await supabaseAdmin
      .from('email_configurations')
      .select('id')
      .limit(1)
      .single()

    if (existing) {
      // Update existing
      const { error } = await supabaseAdmin
        .from('email_configurations')
        .update({ hr_email: hrEmail, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
      if (error) throw new Error(`Failed to update email config: ${error.message}`)
    } else {
      // Create new
      const { error } = await supabaseAdmin
        .from('email_configurations')
        .insert({ hr_email: hrEmail })
      if (error) throw new Error(`Failed to create email config: ${error.message}`)
    }

    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/email-config PUT]', err)
    return NextResponse.json({ error: err?.message || 'Failed to save email config' }, { status: 500, headers: NO_STORE })
  }
}
