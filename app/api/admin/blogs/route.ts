import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import {
  listBlogPosts,
  createBlogPost,
  type BlogWritePayload,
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

export async function GET() {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  try {
    const posts = await listBlogPosts()
    return NextResponse.json({ posts, writable: true }, { headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/blogs GET]', err)
    return NextResponse.json({ error: err?.message || 'Failed to load blogs' }, { status: 500, headers: NO_STORE })
  }
}

function parsePayload(body: any): BlogWritePayload | string {
  if (!body || typeof body !== 'object') return 'Invalid body'
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const slug = typeof body.slug === 'string' ? body.slug.trim() : ''
  if (!title) return 'Title is required'
  if (!slug) return 'Slug is required'
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return 'Slug must be lowercase letters, numbers and hyphens'

  const status = body.status === 'Published' || body.status === 'Scheduled' ? body.status : 'Draft'
  const scheduledFor = typeof body.scheduledFor === 'string' && body.scheduledFor ? body.scheduledFor : null
  if (status === 'Scheduled' && !scheduledFor) return 'Schedule date is required for scheduled posts'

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
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE })
  }
  const body = await request.json().catch(() => null)
  const payload = parsePayload(body)
  if (typeof payload === 'string') {
    return NextResponse.json({ error: payload }, { status: 400, headers: NO_STORE })
  }
  try {
    const id = await createBlogPost(payload)
    return NextResponse.json({ success: true, id }, { status: 201, headers: NO_STORE })
  } catch (err: any) {
    console.error('[admin/blogs POST]', err)
    return NextResponse.json({ error: err?.message || 'Failed to create blog' }, { status: 500, headers: NO_STORE })
  }
}
