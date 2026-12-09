'use client'

import { useState } from 'react'

interface Props {
  /** The URL currently analyzed in the checker */
  targetUrl: string
}

interface LinkGraphEntry {
  outboundCount: number
  inboundCount: number
  inboundSources: { path: string; count: number }[]
}

interface Suggestion {
  to: string
  toTitle: string
  toUrl: string
  sharedKeywords: string[]
  reason: string
}

interface AuditReport {
  summary: { totalPages: number; cornerstonePages: number }
  linkGraph: Record<string, LinkGraphEntry>
  linkingSuggestions: Record<string, Suggestion[]>
}

function toPath(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.pathname.replace(/\/$/, '') || '/'
  } catch {
    return url.replace(/\/$/, '') || '/'
  }
}

export default function LinkAnalysis({ targetUrl }: Props) {
  const [report, setReport] = useState<AuditReport | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/seo-audit', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Audit failed (${res.status})`)
      const data: AuditReport = await res.json()
      setReport(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to run link analysis')
    } finally {
      setLoading(false)
    }
  }

  const targetPath = toPath(targetUrl)
  const entry = report?.linkGraph[targetPath]
  const suggestions = report?.linkingSuggestions[targetPath] ?? []

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-zinc-900 mb-1">Internal Links</h2>
      <p className="text-sm text-zinc-500 mb-4">
        Count the number of internal links from and to this page to improve your site structure, and get
        linking suggestions for relevant pages to make your website easier to navigate.
      </p>

      <button
        onClick={run}
        disabled={loading}
        className="btn-primary px-4 py-2 text-sm disabled:opacity-50"
      >
        {loading ? 'Crawling the site…' : 'Run Link Analysis (crawls the whole site)'}
      </button>
      {error && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

      {report && entry && (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-zinc-50 border border-zinc-100 p-4">
              <div className="text-xs text-zinc-500">Internal links FROM this page</div>
              <div className="text-2xl font-bold text-zinc-900">{entry.outboundCount}</div>
            </div>
            <div className="rounded-lg bg-zinc-50 border border-zinc-100 p-4">
              <div className="text-xs text-zinc-500">Internal links TO this page</div>
              <div className="text-2xl font-bold text-zinc-900">{entry.inboundCount}</div>
            </div>
          </div>

          {entry.inboundSources.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-zinc-700 mb-2">Linked from</h3>
              <div className="flex flex-wrap gap-2">
                {entry.inboundSources.map(source => (
                  <a
                    key={source.path}
                    href={source.path}
                    className="text-xs px-2 py-1 rounded-lg bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  >
                    {source.path} ({source.count})
                  </a>
                ))}
              </div>
            </div>
          )}

          {entry.inboundCount === 0 && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
              No internal links point to this page (orphan page) — add links from related pages.
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-zinc-700 mb-2">Internal linking suggestions</h3>
            {suggestions.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No suggestions — all relevant pages are already linked, or not enough topical overlap was found.
              </p>
            ) : (
              <div className="space-y-2">
                {suggestions.map(suggestion => (
                  <div key={suggestion.to} className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                    <a href={suggestion.to} className="text-sm font-medium text-blue-800 hover:underline">
                      {suggestion.toTitle}
                    </a>
                    <div className="text-xs text-zinc-600 mt-1">{suggestion.reason}</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {suggestion.sharedKeywords.map(keyword => (
                        <span key={keyword} className="text-xs px-2 py-0.5 rounded bg-white/70 text-zinc-700">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {report && !entry && (
        <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
          This page was not part of the crawl (it is not a key page, sampled product/blog page, or cornerstone page),
          so link counts are not available for it. Mark it as cornerstone to include it in every audit.
        </div>
      )}
    </div>
  )
}
