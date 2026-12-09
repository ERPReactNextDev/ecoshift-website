/**
 * POST /api/admin/indexnow
 * Manually ping IndexNow for one or more URLs. Used by the SEO admin panel
 * and can be called from Jaries/CMS webhooks whenever content is published.
 *
 * Body: { urls: string[] }  — absolute URLs or site-relative paths
 */
import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { pingIndexNow } from '@/lib/indexnow'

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

export async function POST(request: NextRequest) {
  if (!(await requireStaff())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const urls: unknown = body?.urls

  if (!Array.isArray(urls) || urls.length === 0) {
    return NextResponse.json({ error: 'urls must be a non-empty array' }, { status: 400 })
  }

  const paths = urls.filter((u): u is string => typeof u === 'string')
  const result = await pingIndexNow(paths)

  return NextResponse.json(result, {
    headers: { 'Cache-Control': 'no-store' },
    status: result.success ? 200 : 207
  })
}
