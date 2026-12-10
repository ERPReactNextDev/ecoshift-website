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

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('projects')
      .select('id, title, client, category, description, image_url, sort_order, is_featured, created_at, updated_at')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    if (error) throw new Error(`Failed to load projects: ${error.message}`)
    const projects = (data || []).map(row => ({
      id: row.id,
      title: row.title,
      client: row.client,
      category: row.category || '',
      description: row.description || '',
      imageUrl: row.image_url,
      sortOrder: row.sort_order,
      isFeatured: row.is_featured,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }))
    return NextResponse.json({ projects }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/projects GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load projects' }, { status: 500, headers: NO_STORE })
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const body = await request.json().catch(() => null)
  const result = parsePayload(body)
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('projects')
      .insert(result.payload)
      .select('id')
      .single()
    if (error) throw new Error(`Failed to create project: ${error.message}`)
    return NextResponse.json({ success: true, id: data.id }, { status: 201, headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/projects POST]', err)
    return NextResponse.json({ error: err?.message || 'Failed to create project' }, { status: 500, headers: NO_STORE })
  }
}
