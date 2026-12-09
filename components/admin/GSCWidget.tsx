'use client'

import { useState } from 'react'

interface GSCWidgetProps {
  data: {
    dateRangeStart: string
    dateRangeEnd: string
    impressions: number
    clicks: number
    ctr: number
    avgPosition: number
    topPages: Array<{
      url: string
      clicks: number
      impressions: number
      ctr: number
      avgPosition: number
    }>
    topQueries: Array<{
      query: string
      clicks: number
      impressions: number
      ctr: number
      avgPosition: number
    }>
    cached: boolean
  } | null
  connected: boolean
  onConnect: () => void
  onRefresh: () => void
  loading: boolean
}

export function GSCWidget({ data, connected, onConnect, onRefresh, loading }: GSCWidgetProps) {
  const [days, setDays] = useState(28)

  const formatNumber = (n: number) => new Intl.NumberFormat('en-US').format(n)
  const formatPercent = (n: number) => n.toFixed(2) + '%'

  if (!connected) {
    return (
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-zinc-900 mb-2">Google Search Console</h2>
        <p className="text-sm text-zinc-500 mb-4">
          Connect your Google Search Console to see search performance data.
        </p>
        <button
          onClick={onConnect}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-medium transition-colors"
        >
          Connect GSC
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Key metrics */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-zinc-900">Search Performance</h2>
          <div className="flex items-center gap-2">
            <select
              value={days}
              onChange={(e) => { setDays(parseInt(e.target.value)); onRefresh() }}
              className="text-sm border border-zinc-200 rounded-lg px-2 py-1"
            >
              <option value={7}>Last 7 days</option>
              <option value={28}>Last 28 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="text-sm text-zinc-600 hover:text-zinc-900 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>

        {data ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Impressions', value: formatNumber(data.impressions) },
                { label: 'Clicks', value: formatNumber(data.clicks) },
                { label: 'Avg CTR', value: formatPercent(data.ctr) },
                { label: 'Avg Position', value: data.avgPosition.toFixed(2) }
              ].map((stat) => (
                <div key={stat.label} className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
                  <div className="text-sm text-zinc-500">{stat.label}</div>
                  <div className="text-2xl font-bold text-zinc-900 mt-1">{stat.value}</div>
                </div>
              ))}
            </div>

            {data.cached && (
              <p className="text-xs text-zinc-400 mt-3">Cached data (updated within 24h)</p>
            )}
          </>
        ) : (
          <div className="text-center py-8 text-zinc-500">
            {loading ? 'Loading data...' : 'No data available. Click Refresh to fetch.'}
          </div>
        )}
      </div>

      {/* Top pages */}
      {data && data.topPages.length > 0 && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-zinc-900 mb-4">Top 5 Pages</h3>
          <div className="space-y-2">
            {data.topPages.map((page, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm border-b border-zinc-100 pb-2 last:border-0">
                <span className="text-zinc-600 truncate flex-1">{page.url}</span>
                <div className="flex gap-4 ml-4 text-zinc-900">
                  <span className="w-16 text-right">{page.clicks}</span>
                  <span className="w-16 text-right">{formatNumber(page.impressions)}</span>
                  <span className="w-16 text-right">{formatPercent(page.ctr)}</span>
                  <span className="w-16 text-right">{page.avgPosition.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top queries */}
      {data && data.topQueries.length > 0 && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-zinc-900 mb-4">Top 5 Queries</h3>
          <div className="space-y-2">
            {data.topQueries.map((query, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm border-b border-zinc-100 pb-2 last:border-0">
                <span className="text-zinc-600 truncate flex-1">{query.query}</span>
                <div className="flex gap-4 ml-4 text-zinc-900">
                  <span className="w-16 text-right">{query.clicks}</span>
                  <span className="w-16 text-right">{formatNumber(query.impressions)}</span>
                  <span className="w-16 text-right">{formatPercent(query.ctr)}</span>
                  <span className="w-16 text-right">{query.avgPosition.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
