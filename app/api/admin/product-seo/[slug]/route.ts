import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { upsertProductSeoOverride, getProductSeoOverride } from '@/lib/product-seo-overrides'

interface Props { params: Promise<{ slug: string }> }

async function requireStaff(): Promise<{ ok: boolean; userId: string }> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, userId: '' }
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  const ok = profile?.role === 'staff' || profile?.role === 'admin'
  return { ok, userId: user.id }
}

export async function GET(_: NextRequest, { params }: Props) {
  const { slug } = await params
  const { ok } = await requireStaff()
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const override = await getProductSeoOverride(slug)
  return NextResponse.json({ override }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest, { params }: Props) {
  const { slug } = await params
  const { ok, userId } = await requireStaff()
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

  const result = await upsertProductSeoOverride(slug, {
    seo_title: body.seo_title ?? null,
    seo_description: body.seo_description ?? null,
    seo_canonical: body.seo_canonical ?? null,
    seo_robots: body.seo_robots ?? null,
    og_title: body.og_title ?? null,
    og_description: body.og_description ?? null,
    og_image: body.og_image ?? null,
    twitter_title: body.twitter_title ?? null,
    twitter_description: body.twitter_description ?? null,
    twitter_image: body.twitter_image ?? null
  }, userId)

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }
  return NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } })
}
