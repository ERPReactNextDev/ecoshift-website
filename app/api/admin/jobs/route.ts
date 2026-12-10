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

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('career_vacancies')
      .select('id, title, category, job_type, location, description, qualifications, status, created_at, updated_at')
      .order('created_at', { ascending: false })
    if (error) throw new Error(`Failed to load jobs: ${error.message}`)
    const jobs = (data || []).map(row => ({
      id: row.id,
      title: row.title,
      category: row.category || '',
      jobType: row.job_type || '',
      location: row.location || '',
      description: row.description || '',
      qualifications: Array.isArray(row.qualifications) ? row.qualifications : [],
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }))
    return NextResponse.json({ jobs }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/jobs GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load jobs' }, { status: 500, headers: NO_STORE })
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
      .from('career_vacancies')
      .insert(result.payload)
      .select('id')
      .single()
    if (error) throw new Error(`Failed to create job: ${error.message}`)
    return NextResponse.json({ success: true, id: data.id }, { status: 201, headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/jobs POST]', err)
    return NextResponse.json({ error: err?.message || 'Failed to create job' }, { status: 500, headers: NO_STORE })
  }
}
