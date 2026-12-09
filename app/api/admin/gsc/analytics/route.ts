import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { fetchGSCAnalytics, refreshGSCAccessToken } from '@/lib/gsc-api'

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
    if (!(await requireStaff())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = request.nextUrl
    const days = parseInt(searchParams.get('days') || '28', 10)
    const force = searchParams.get('force') === 'true'

    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Check if we have cached data
    if (!force) {
      const { data: cached } = await supabaseAdmin
        .from('gsc_analytics')
        .select('*')
        .eq('date_range_start', startDate.toISOString().split('T')[0])
        .eq('date_range_end', endDate.toISOString().split('T')[0])
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (cached && cached.created_at) {
        const cacheAge = Date.now() - new Date(cached.created_at).getTime()
        // Cache for 24 hours
        if (cacheAge < 24 * 60 * 60 * 1000) {
          return NextResponse.json({
            dateRangeStart: cached.date_range_start,
            dateRangeEnd: cached.date_range_end,
            impressions: cached.impressions,
            clicks: cached.clicks,
            ctr: cached.ctr,
            avgPosition: cached.avg_position,
            topPages: cached.top_pages,
            topQueries: cached.top_queries,
            cached: true
          })
        }
      }
    }

    // Get credentials
    const { data: creds, error: credsError } = await supabaseAdmin
      .from('gsc_credentials')
      .select('*')
      .single()

    if (credsError || !creds) {
      return NextResponse.json({ error: 'GSC not connected' }, { status: 400 })
    }

    // Check if token needs refresh
    let accessToken = creds.access_token
    if (new Date(creds.expires_at) < new Date(Date.now() + 5 * 60 * 1000)) {
      const newTokens = await refreshGSCAccessToken(creds.refresh_token)
      accessToken = newTokens.access_token
      const expiresAt = new Date(Date.now() + newTokens.expires_in * 1000).toISOString()

      await supabaseAdmin
        .from('gsc_credentials')
        .update({ access_token: accessToken, expires_at: expiresAt })
        .eq('id', creds.id)
    }

    // Site URL from env or default
    const siteUrl = process.env.GSC_SITE_URL || 'sc-domain:ecoshift-corporation.vercel.app'

    // Fetch fresh data
    const analytics = await fetchGSCAnalytics(
      accessToken,
      siteUrl,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    )

    // Cache the result
    await supabaseAdmin
      .from('gsc_analytics')
      .insert({
        date_range_start: analytics.dateRangeStart,
        date_range_end: analytics.dateRangeEnd,
        impressions: analytics.impressions,
        clicks: analytics.clicks,
        ctr: analytics.ctr,
        avg_position: analytics.avgPosition,
        top_pages: analytics.topPages as any,
        top_queries: analytics.topQueries as any
      })

    return NextResponse.json({ ...analytics, cached: false })
  } catch (error) {
    console.error('GSC analytics error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch GSC analytics' },
      { status: 500 }
    )
  }
}
