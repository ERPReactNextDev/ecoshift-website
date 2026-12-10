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

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaffOrSeo('announcements'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  const body = await request.json().catch(() => null)
  const result = parsePayload(body)
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400, headers: NO_STORE })
  }
  try {
    const { error } = await supabaseAdmin
      .from('announcements')
      .update(result.payload)
      .eq('id', id)
    if (error) throw new Error(`Failed to update announcement: ${error.message}`)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/announcements PATCH]', err)
    return NextResponse.json({ error: err?.message || 'Failed to update announcement' }, { status: 500, headers: NO_STORE })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaffOrSeo('announcements'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  try {
    const { error } = await supabaseAdmin
      .from('announcements')
      .delete()
      .eq('id', id)
    if (error) throw new Error(`Failed to delete announcement: ${error.message}`)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/announcements DELETE]', err)
    return NextResponse.json({ error: err?.message || 'Failed to delete announcement' }, { status: 500, headers: NO_STORE })
  }
}
