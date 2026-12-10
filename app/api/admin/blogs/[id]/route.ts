import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import {
  getBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from '@/lib/jaries-admin'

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

function parsePayload(body: any) {
  if (!body || typeof body !== 'object') return { error: 'Invalid body' as const }
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const slug = typeof body.slug === 'string' ? body.slug.trim() : ''
  if (!title) return { error: 'Title is required' as const }
  if (!slug) return { error: 'Slug is required' as const }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { error: 'Slug must be lowercase letters, numbers and hyphens' as const }

  const status = body.status === 'Published' || body.status === 'Scheduled' ? body.status : 'Draft'
  const scheduledFor = typeof body.scheduledFor === 'string' && body.scheduledFor ? body.scheduledFor : null
  if (status === 'Scheduled' && !scheduledFor) return { error: 'Schedule date is required for scheduled posts' as const }

  const sections = Array.isArray(body.sections)
    ? body.sections.slice(0, 100).map((s: any, i: number) => ({
        id: typeof s?.id === 'string' && s.id ? s.id : `section-${i}`,
        type: s?.type === 'image-detail' ? 'image-detail' : 'paragraph',
        title: typeof s?.title === 'string' ? s.title.slice(0, 300) : undefined,
        description: typeof s?.description === 'string' ? s.description.slice(0, 20000) : undefined,
        imageUrl: typeof s?.imageUrl === 'string' ? s.imageUrl.slice(0, 1000) : undefined,
      }))
    : []

  return {
    payload: {
      title: title.slice(0, 300),
      slug: slug.slice(0, 200),
      category: typeof body.category === 'string' ? body.category.trim().slice(0, 100) : '',
      coverImage: typeof body.coverImage === 'string' && body.coverImage ? body.coverImage.slice(0, 1000) : null,
      author: typeof body.author === 'string' && body.author.trim() ? body.author.trim().slice(0, 120) : 'Ecoshift Team',
      status,
      scheduledFor,
      sections,
      seo: {
        title: typeof body.seo?.title === 'string' ? body.seo.title.slice(0, 300) : title,
        slug: typeof body.seo?.slug === 'string' && body.seo.slug.trim() ? body.seo.slug.trim().slice(0, 200) : slug,
        description: typeof body.seo?.description === 'string' ? body.seo.description.slice(0, 500) : '',
      },
    },
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  try {
    const post = await getBlogPost(id)
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
    return NextResponse.json({ post }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/blogs/:id GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load blog' }, { status: 500, headers: NO_STORE })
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
    const existing = await getBlogPost(id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
    await updateBlogPost(id, result.payload)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/blogs/:id PUT]', err)
    return NextResponse.json({ error: err?.message || 'Failed to update blog' }, { status: 500, headers: NO_STORE })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const { id } = await params
  try {
    const existing = await getBlogPost(id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404, headers: NO_STORE })
    await deleteBlogPost(id)
    return NextResponse.json({ success: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/blogs/:id DELETE]', err)
    return NextResponse.json({ error: err?.message || 'Failed to delete blog' }, { status: 500, headers: NO_STORE })
  }
}
