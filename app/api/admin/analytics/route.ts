import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { supabaseAdmin } from '@/lib/supabase-server'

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

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    if (!(await requireStaff())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = request.nextUrl
    const days = parseInt(searchParams.get('days') || '30', 10)
    const startDate = new Date(Date.now() - days * 86400000).toISOString()

    // Get page visits count (use supabaseAdmin to bypass RLS)
    const { count: pageVisitsCount } = await supabaseAdmin
      .from('page_visits')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate)

    // Get unique page visits (by session)
    const { data: uniquePageVisits } = await supabaseAdmin
      .from('page_visits')
      .select('page_path, session_id')
      .gte('created_at', startDate)

    const uniquePages = new Set()
    for (const visit of uniquePageVisits || []) {
      uniquePages.add(visit.page_path)
    }

    // Get clicks count
    const { count: clicksCount } = await supabaseAdmin
      .from('clicks')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate)

    // Get clicks by type
    const { data: clicksByType } = await supabaseAdmin
      .from('clicks')
      .select('click_type')
      .gte('created_at', startDate)

    const clicksTypeCount: Record<string, number> = {}
    for (const click of clicksByType || []) {
      clicksTypeCount[click.click_type] = (clicksTypeCount[click.click_type] || 0) + 1
    }

    // Get general visits (unique sessions)
    const { count: generalVisitsCount } = await supabaseAdmin
      .from('general_visits')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startDate)

    // Get top pages
    const { data: topPagesData } = await supabaseAdmin
      .from('page_visits')
      .select('page_path')
      .gte('created_at', startDate)

    const pageCounts: Record<string, number> = {}
    for (const page of topPagesData || []) {
      pageCounts[page.page_path] = (pageCounts[page.page_path] || 0) + 1
    }

    const topPages = Object.entries(pageCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([path, count]) => ({ path, count }))

    return NextResponse.json({
      pageVisits: pageVisitsCount || 0,
      uniquePages: uniquePages.size,
      clicks: clicksCount || 0,
      clicksByType: clicksTypeCount,
      generalVisits: generalVisitsCount || 0,
      topPages,
      period: `${days} days`
    })
  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
