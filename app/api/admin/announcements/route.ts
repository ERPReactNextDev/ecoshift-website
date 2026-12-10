import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { requireStaffOrSeo } from '@/lib/require-role'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }

function parsePayload(body: any): { payload: Record<string, unknown> } | { error: string } {
  if (!body || typeof body !== 'object') return { error: 'Invalid body' }
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title) return { error: 'Title is required' }
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (!message) return { error: 'Message is required' }

  return {
    payload: {
      title: title.slice(0, 200),
      message: message.slice(0, 500),
      type: typeof body.type === 'string' && ['info', 'warning', 'success', 'error'].includes(body.type) ? body.type : 'info',
      is_active: Boolean(body.isActive),
      starts_at: body.startsAt ? new Date(body.startsAt).toISOString() : null,
      ends_at: body.endsAt ? new Date(body.endsAt).toISOString() : null,
    },
  }
}

export async function GET() {
  if (!(await requireStaffOrSeo('announcements'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('announcements')
      .select('id, title, message, type, is_active, starts_at, ends_at, created_at, updated_at')
      .order('created_at', { ascending: false })
    if (error) throw new Error(`Failed to load announcements: ${error.message}`)
    const announcements = (data || []).map(row => ({
      id: row.id,
      title: row.title,
      message: row.message,
      type: row.type || 'info',
      isActive: row.is_active,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }))
    return NextResponse.json({ announcements }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/announcements GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load announcements' }, { status: 500, headers: NO_STORE })
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireStaffOrSeo('announcements'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const body = await request.json().catch(() => null)
  const result = parsePayload(body)
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('announcements')
      .insert(result.payload)
      .select('id')
      .single()
    if (error) throw new Error(`Failed to create announcement: ${error.message}`)
    return NextResponse.json({ success: true, id: data.id }, { status: 201, headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/announcements POST]', err)
    return NextResponse.json({ error: err?.message || 'Failed to create announcement' }, { status: 500, headers: NO_STORE })
  }
}
