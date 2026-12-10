import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { requireAdmin } from '@/lib/require-role'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'no-store' }
const VALID_ROLES = ['customer', 'staff', 'admin', 'seo'] as const

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  const body = await request.json().catch(() => null)
  const role = body?.role
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400, headers: NO_STORE })
  }

  try {
    const { error } = await supabaseAdmin
      .from('profiles')
      .update({ role })
      .eq('id', id)
    if (error) throw new Error(`Failed to update role: ${error.message}`)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/users/:id PUT]', err)
    return NextResponse.json({ error: err?.message || 'Failed to update role' }, { status: 500, headers: NO_STORE })
  }
}
