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

function parsePayload(body: any): { payload: Record<string, unknown> } | { error: string } {
  if (!body || typeof body !== 'object') return { error: 'Invalid body' }
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title) return { error: 'Title is required' }
  const client = typeof body.client === 'string' ? body.client.trim() : ''
  if (!client) return { error: 'Client is required' }

  return {
    payload: {
      title: title.slice(0, 200),
      client: client.slice(0, 200),
      category: typeof body.category === 'string' ? body.category.trim().slice(0, 100) : '',
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 5000) : '',
      image_url: typeof body.imageUrl === 'string' && body.imageUrl ? body.imageUrl.slice(0, 1000) : null,
      sort_order: typeof body.sortOrder === 'number' ? body.sortOrder : 0,
      is_featured: Boolean(body.isFeatured),
    },
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  try {
    const { data, error } = await supabaseAdmin
      .from('projects')
      .select('id, title, client, category, description, image_url, sort_order, is_featured, created_at, updated_at')
      .eq('id', id)
      .single()
    if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
    return NextResponse.json({
      project: {
        id: data.id,
        title: data.title,
        client: data.client,
        category: data.category || '',
        description: data.description || '',
        imageUrl: data.image_url,
        sortOrder: data.sort_order,
        isFeatured: data.is_featured,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/projects/:id GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load project' }, { status: 500, headers: NO_STORE })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  const body = await request.json().catch(() => null)
  const result = parsePayload(body)
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('projects')
      .update({ ...result.payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
      .single()
    if (error) {
      if (error.code === 'PGRST116') return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
      throw new Error(`Failed to update project: ${error.message}`)
    }
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/projects/:id PUT]', err)
    return NextResponse.json({ error: err?.message || 'Failed to update project' }, { status: 500, headers: NO_STORE })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  try {
    const { error } = await supabaseAdmin
      .from('projects')
      .delete()
      .eq('id', id)
    if (error) throw new Error(`Failed to delete project: ${error.message}`)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/projects/:id DELETE]', err)
    return NextResponse.json({ error: err?.message || 'Failed to delete project' }, { status: 500, headers: NO_STORE })
  }
}
