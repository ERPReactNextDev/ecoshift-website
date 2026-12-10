import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { requireStaffOrSeo } from '@/lib/require-role'

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' }

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireStaffOrSeo('clients'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const { name, logo, project, website, isActive, sortOrder } = body

    const { data, error } = await supabaseAdmin
      .from('clients')
      .update({
        name,
        logo,
        project: project || null,
        website: website || null,
        is_active: isActive !== undefined ? isActive : true,
        sort_order: sortOrder !== undefined ? sortOrder : undefined,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ client: data }, { headers: NO_STORE })
  } catch (error) {
    console.error('[api/admin/clients/[id]] PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update client' }, { status: 500, headers: NO_STORE })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireStaffOrSeo('clients'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }

  try {
    const { id } = await params

    const { error } = await supabaseAdmin
      .from('clients')
      .delete()
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (error) {
    console.error('[api/admin/clients/[id]] DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete client' }, { status: 500, headers: NO_STORE })
  }
}
