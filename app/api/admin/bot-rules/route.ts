import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { getBotRules, setBotRule } from '@/lib/bot-blocker'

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

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const result = await getBotRules(true) // bypass cache for the admin view
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const userAgent = typeof body?.userAgent === 'string' ? body.userAgent : ''
  const allowed = Boolean(body?.allowed)

  if (!userAgent) {
    return NextResponse.json({ error: 'userAgent is required' }, { status: 400 })
  }

  const result = await setBotRule(userAgent, allowed)
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }
  return NextResponse.json(
    { success: true },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
