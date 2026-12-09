import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { getSEOTaskList, setTaskDone } from '@/lib/seo-tasks'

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
  const list = await getSEOTaskList()
  return NextResponse.json(list, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const taskKey = typeof body?.taskKey === 'string' ? body.taskKey : ''
  const done = Boolean(body?.done)

  if (!taskKey) {
    return NextResponse.json({ error: 'taskKey is required' }, { status: 400 })
  }

  const result = await setTaskDone(taskKey, done)
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }
  return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } })
}
