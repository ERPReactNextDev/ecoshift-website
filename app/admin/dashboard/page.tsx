import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase-server'
import GSCDashboard from '@/components/admin/GSCDashboard'

interface AnalyticsData {
  pageVisits: number
  uniquePages: number
  clicks: number
  clicksByType: Record<string, number>
  generalVisits: number
  topPages: Array<{ path: string; count: number }>
  period: string
}

async function getAnalyticsData(): Promise<AnalyticsData> {
  const days = 30
  const startDate = new Date(Date.now() - days * 86400000).toISOString()

  // Get page visits count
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

  return {
    pageVisits: pageVisitsCount || 0,
    uniquePages: uniquePages.size,
    clicks: clicksCount || 0,
    clicksByType: clicksTypeCount,
    generalVisits: generalVisitsCount || 0,
    topPages,
    period: `${days} days`
  }
}

export default async function AdminDashboardPage() {
  const analytics = await getAnalyticsData()

  // Get quotation stats for quick overview
  const [{ count: pending }, { count: won }, { count: last30 }] = await Promise.all([
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'won'),
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true })
      .gte('created_at', new Date(Date.now() - 30 * 86400000).toISOString())
  ])

  // Get blog stats
  const [{ count: totalBlogs }, { count: publishedBlogs }, { count: draftBlogs }] = await Promise.all([
    supabaseAdmin.from('blogs').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('blogs').select('*', { count: 'exact', head: true }).eq('is_published', true),
    supabaseAdmin.from('blogs').select('*', { count: 'exact', head: true }).eq('status', 'Draft'),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">Overview of website traffic and quotation activity.</p>
      </div>

      {/* Website Analytics */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-zinc-900">Website Traffic</h2>
          <span className="text-xs text-zinc-500 bg-zinc-100 px-2 py-1 rounded-full">{analytics.period}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Page visits', value: analytics.pageVisits, sub: 'total views' },
            { label: 'Unique pages', value: analytics.uniquePages, sub: 'different pages' },
            { label: 'Clicks', value: analytics.clicks, sub: 'total interactions' },
            { label: 'Visitors', value: analytics.generalVisits, sub: 'unique sessions' }
          ].map(stat => (
            <div key={stat.label} className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
              <div className="text-sm text-zinc-500">{stat.label}</div>
              <div className="text-3xl font-bold text-zinc-900 mt-1 tabular-nums">{stat.value}</div>
              <div className="text-xs text-zinc-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Click breakdown */}
        {Object.keys(analytics.clicksByType).length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-zinc-700 mb-3">Click breakdown</h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(analytics.clicksByType).map(([type, count]) => (
                <div key={type} className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5">
                  <span className="text-xs text-zinc-600 capitalize">{type}</span>
                  <span className="text-sm font-semibold text-zinc-900">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top pages */}
        {analytics.topPages.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-zinc-700 mb-3">Top pages</h3>
            <div className="space-y-2">
              {analytics.topPages.slice(0, 5).map((page, idx) => (
                <div key={page.path} className="flex items-center justify-between text-sm bg-zinc-50 border border-zinc-100 rounded-lg px-4 py-2">
                  <span className="text-zinc-600 truncate flex-1">{idx + 1}. {page.path}</span>
                  <span className="text-zinc-900 font-medium ml-4">{page.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {analytics.pageVisits === 0 && analytics.generalVisits === 0 && (
          <div className="mt-6 text-center py-8 bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
            <p className="text-sm text-zinc-500">No traffic recorded yet.</p>
            <p className="text-xs text-zinc-400 mt-1">Data appears here once visitors open the website.</p>
          </div>
        )}
      </div>

      {/* Quick Quotation Stats */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-zinc-900">Quotation Activity</h2>
          <Link href="/admin/quotations" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Last 30 days', value: last30 ?? 0, sub: 'new requests' },
            { label: 'Pending', value: pending ?? 0, sub: 'awaiting review' },
            { label: 'Won', value: won ?? 0, sub: 'converted' }
          ].map(stat => (
            <div key={stat.label} className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
              <div className="text-sm text-zinc-500">{stat.label}</div>
              <div className="text-3xl font-bold text-zinc-900 mt-1 tabular-nums">{stat.value}</div>
              <div className="text-xs text-zinc-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Blog Stats */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-zinc-900">Blog Posts</h2>
          <Link href="/admin/blogs" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            Manage →
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total', value: totalBlogs ?? 0, sub: 'all posts' },
            { label: 'Published', value: publishedBlogs ?? 0, sub: 'live on site' },
            { label: 'Drafts', value: draftBlogs ?? 0, sub: 'in progress' }
          ].map(stat => (
            <div key={stat.label} className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
              <div className="text-sm text-zinc-500">{stat.label}</div>
              <div className="text-3xl font-bold text-zinc-900 mt-1 tabular-nums">{stat.value}</div>
              <div className="text-xs text-zinc-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Google Search Console */}
      <GSCDashboard />
    </div>
  )
}
