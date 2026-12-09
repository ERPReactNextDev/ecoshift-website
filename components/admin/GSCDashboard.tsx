import { supabaseAdmin } from '@/lib/supabase-server'
import { GSCWidget } from './GSCWidget'

export default async function GSCDashboard() {
  // Check if GSC is connected
  const { data: creds } = await supabaseAdmin
    .from('gsc_credentials')
    .select('id')
    .single()

  const connected = !!creds

  // Fetch analytics if connected
  let data = null
  if (connected) {
    const { data: analytics } = await supabaseAdmin
      .from('gsc_analytics')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (analytics) {
      data = {
        dateRangeStart: analytics.date_range_start,
        dateRangeEnd: analytics.date_range_end,
        impressions: analytics.impressions,
        clicks: analytics.clicks,
        ctr: analytics.ctr,
        avgPosition: analytics.avg_position,
        topPages: analytics.top_pages,
        topQueries: analytics.top_queries,
        cached: true
      }
    }
  }

  return (
    <GSCWidget
      data={data}
      connected={connected}
      onConnect={() => {
        // Trigger OAuth flow
        window.location.href = '/api/admin/gsc/auth'
      }}
      onRefresh={() => {
        // Trigger refresh
        fetch('/api/admin/gsc/analytics?force=true')
          .then(res => res.json())
          .then(() => window.location.reload())
      }}
      loading={false}
    />
  )
}
