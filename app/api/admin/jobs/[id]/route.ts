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
const STATUSES = ['Open', 'Closed', 'Draft'] as const
type JobStatus = typeof STATUSES[number]

function parsePayload(body: any): { payload: Record<string, unknown> } | { error: string } {
  if (!body || typeof body !== 'object') return { error: 'Invalid body' }
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title) return { error: 'Title is required' }

  const status = STATUSES.includes(body.status) ? body.status as JobStatus : 'Draft'
  const qualifications = Array.isArray(body.qualifications)
    ? body.qualifications
        .filter((q: unknown): q is string => typeof q === 'string')
        .map((q: string) => q.trim().slice(0, 500))
        .filter(Boolean)
        .slice(0, 50)
    : []

  return {
    payload: {
      title: title.slice(0, 200),
      category: typeof body.category === 'string' ? body.category.trim().slice(0, 100) : '',
      job_type: typeof body.jobType === 'string' ? body.jobType.trim().slice(0, 50) : '',
      location: typeof body.location === 'string' ? body.location.trim().slice(0, 200) : '',
      description: typeof body.description === 'string' ? body.description.trim().slice(0, 20000) : '',
      qualifications,
      status,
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
      .from('career_vacancies')
      .select('id, title, category, job_type, location, description, qualifications, status, created_at, updated_at')
      .eq('id', id)
      .single()
    if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
    return NextResponse.json({
      job: {
        id: data.id,
        title: data.title,
        category: data.category || '',
        jobType: data.job_type || '',
        location: data.location || '',
        description: data.description || '',
        qualifications: Array.isArray(data.qualifications) ? data.qualifications : [],
        status: data.status,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      },
    }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/jobs/:id GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load job' }, { status: 500, headers: NO_STORE })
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
      .from('career_vacancies')
      .update({ ...result.payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
      .single()
    if (error) {
      if (error.code === 'PGRST116') return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
      throw new Error(`Failed to update job: ${error.message}`)
    }
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/jobs/:id PUT]', err)
    return NextResponse.json({ error: err?.message || 'Failed to update job' }, { status: 500, headers: NO_STORE })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  try {
    const { error } = await supabaseAdmin
      .from('career_vacancies')
      .delete()
      .eq('id', id)
    if (error) throw new Error(`Failed to delete job: ${error.message}`)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/jobs/:id DELETE]', err)
    return NextResponse.json({ error: err?.message || 'Failed to delete job' }, { status: 500, headers: NO_STORE })
  }
}
