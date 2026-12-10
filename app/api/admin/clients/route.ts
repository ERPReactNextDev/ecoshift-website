import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { requireStaffOrSeo } from '@/lib/require-role'

const NO_STORE = { 'Cache-Control': 'no-store, max-age=0' }

export async function GET() {
  if (!(await requireStaffOrSeo('clients'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('clients')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) throw error

    return NextResponse.json({ clients: data }, { headers: NO_STORE })
  } catch (error) {
    console.error('[api/admin/clients] GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500, headers: NO_STORE })
  }
}

export async function POST(request: Request) {
  if (!(await requireStaffOrSeo('clients'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }

  try {
    const body = await request.json()
    const { name, logo, project, website, sortOrder } = body

    const { data, error } = await supabaseAdmin
      .from('clients')
      .insert({
        name,
        logo,
        project: project || null,
        website: website || null,
        sort_order: sortOrder || 0,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ client: data }, { headers: NO_STORE })
  } catch (error) {
    console.error('[api/admin/clients] POST error:', error)
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500, headers: NO_STORE })
  }
}
