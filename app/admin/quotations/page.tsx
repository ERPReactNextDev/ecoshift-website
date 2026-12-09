import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase-server'

interface AnalyticsData {
  pageVisits: number
  uniquePages: number
  clicks: number
  clicksByType: Record<string, number>
  generalVisits: number
  topPages: Array<{ path: string; count: number }>
  period: string
}

const STATUSES = ['pending', 'reviewed', 'quoted', 'won', 'lost'] as const

const statusStyle: Record<string, { badge: string; bar: string }> = {
  pending: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', bar: 'bg-amber-400' },
  reviewed: { badge: 'bg-sky-50 text-sky-700 ring-sky-200', bar: 'bg-sky-400' },
  quoted: { badge: 'bg-violet-50 text-violet-700 ring-violet-200', bar: 'bg-violet-400' },
  won: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', bar: 'bg-emerald-500' },
  lost: { badge: 'bg-rose-50 text-rose-700 ring-rose-200', bar: 'bg-rose-400' }
}
const fallbackStyle = { badge: 'bg-zinc-100 text-zinc-600 ring-zinc-200', bar: 'bg-zinc-300' }

interface Props { searchParams: Promise<{ status?: string; search?: string; page?: string }> }

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

function timeAgo(iso: string) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function initials(name: string) {
  return (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

async function getAnalyticsData(): Promise<AnalyticsData | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/admin/analytics?days=30`, { cache: 'no-store' })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

function Badge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${(statusStyle[status] ?? fallbackStyle).badge}`}>
      {status}
    </span>
  )
}

export default async function AdminQuotationsPage({ searchParams }: Props) {
  const params = await searchParams
  const status = params.status ?? ''
  const search = params.search ?? ''
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)
  const perPage = 20

  const analytics = await getAnalyticsData()

  let query = supabaseAdmin.from('quotations').select('*', { count: 'exact' }).order('created_at', { ascending: false })
  if (status) query = query.eq('status', status)
  if (search) query = query.or(`reference.ilike.%${search}%,customer_name.ilike.%${search}%,email.ilike.%${search}%`)
  query = query.range((page - 1) * perPage, page * perPage - 1)

  const { data: quotations, count } = await query
  const total = count ?? 0
  const totalPages = Math.ceil(total / perPage)

  const [{ count: pending }, { count: won }, { count: last30 }, { count: allTime }] = await Promise.all([
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true }).eq('status', 'won'),
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true }).gte('created_at', new Date(Date.now() - 30 * 86400000).toISOString()),
    supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true })
  ])

  const { data: statusRows } = await supabaseAdmin.from('quotations').select('status')
  const statusDist: Record<string, number> = {}
  for (const r of statusRows ?? []) statusDist[r.status] = (statusDist[r.status] ?? 0) + 1
  const distTotal = Object.values(statusDist).reduce((a, b) => a + b, 0)

  const pageHref = (p: number) =>
    `/admin/quotations?page=${p}${status ? `&status=${status}` : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`

  const stats = [
    { label: 'Total requests', value: allTime ?? 0, sub: 'all time' },
    { label: 'Last 30 days', value: last30 ?? 0, sub: 'new requests' },
    { label: 'Pending', value: pending ?? 0, sub: 'awaiting review', accent: (pending ?? 0) > 0 },
    { label: 'Won', value: won ?? 0, sub: 'converted' }
  ]

  const web = [
    { label: 'Page visits', value: analytics?.pageVisits ?? 0 },
    { label: 'Unique pages', value: analytics?.uniquePages ?? 0 },
    { label: 'Clicks', value: analytics?.clicks ?? 0 },
    { label: 'Visitors', value: analytics?.generalVisits ?? 0 }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Quotation requests</h1>
          <p className="text-sm text-zinc-500 mt-1">Review and follow up on incoming quote requests.</p>
        </div>
      </div>

      {/* Key numbers: one card, divided */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-zinc-200 bg-white rounded-2xl border border-zinc-200 shadow-sm">
        {stats.map(s => (
          <div key={s.label} className="p-5">
            <div className="text-sm text-zinc-500">{s.label}</div>
            <div className={`text-3xl font-bold mt-1 tabular-nums ${s.accent ? 'text-amber-600' : 'text-zinc-900'}`}>{s.value}</div>
            <div className="text-xs text-zinc-400 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Status distribution */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-zinc-900">Status breakdown</h2>
          {distTotal > 0 ? (
            <>
              <div className="flex h-2.5 rounded-full overflow-hidden bg-zinc-100 mt-4">
                {STATUSES.filter(s => statusDist[s]).map(s => (
                  <div key={s} className={statusStyle[s].bar} style={{ width: `${(statusDist[s] / distTotal) * 100}%` }} />
                ))}
              </div>
              <ul className="mt-4 space-y-2">
                {STATUSES.filter(s => statusDist[s]).map(s => (
                  <li key={s} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-zinc-600 capitalize">
                      <span className={`h-2 w-2 rounded-full ${statusStyle[s].bar}`} />{s}
                    </span>
                    <span className="text-zinc-900 font-medium tabular-nums">
                      {statusDist[s]} <span className="text-zinc-400 font-normal">· {Math.round((statusDist[s] / distTotal) * 100)}%</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-zinc-500 mt-4">No quotations yet.</p>
          )}
        </section>

        {/* Website analytics */}
        <section className="lg:col-span-3 bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900">Website traffic</h2>
            <span className="text-xs text-zinc-400">{analytics?.period || 'Last 30 days'}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            {web.map(w => (
              <div key={w.label}>
                <div className="text-2xl font-bold text-zinc-900 tabular-nums">{w.value}</div>
                <div className="text-xs text-zinc-500">{w.label}</div>
              </div>
            ))}
          </div>

          {analytics && analytics.topPages.length > 0 ? (
            <div className="mt-5 border-t border-zinc-100 pt-4">
              <div className="text-xs font-medium text-zinc-500 mb-2">Most visited</div>
              <ul className="space-y-1.5">
                {analytics.topPages.slice(0, 5).map(p => (
                  <li key={p.path} className="flex items-center justify-between text-sm">
                    <span className="text-zinc-600 truncate">{p.path}</span>
                    <span className="text-zinc-900 font-medium tabular-nums ml-3">{p.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-5 border-t border-zinc-100 pt-4 text-sm text-zinc-500">
              No traffic recorded yet. Data appears here once visitors open the website.
            </p>
          )}
        </section>
      </div>

      {/* Filters + table */}
      <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <form method="GET" className="flex flex-wrap items-center gap-3 p-4 border-b border-zinc-200">
          <select name="status" defaultValue={status} aria-label="Status"
            className="h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30">
            <option value="">All statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <input type="search" name="search" defaultValue={search} placeholder="Search reference, name or email"
            aria-label="Search"
            className="h-9 flex-1 min-w-[220px] rounded-lg border border-zinc-200 bg-white text-zinc-800 placeholder:text-zinc-400 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
          <button type="submit" className="h-9 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 text-sm font-medium transition-colors">Filter</button>
          {(status || search) && (
            <Link href="/admin/quotations" className="h-9 inline-flex items-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 px-4 text-sm transition-colors">Clear</Link>
          )}
        </form>

        {(quotations?.length ?? 0) > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-zinc-50 text-left text-xs font-medium text-zinc-500 border-b border-zinc-200">
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Received</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {quotations!.map(q => (
                  <tr key={q.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium">
                      <Link href={`/admin/quotations/${q.id}`} className="text-brand-700 hover:underline">{q.reference}</Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-8 shrink-0 rounded-full bg-brand-50 text-brand-700 text-xs font-semibold flex items-center justify-center">{initials(q.customer_name)}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-zinc-900 truncate">{q.customer_name}</div>
                          <div className="text-xs text-zinc-500 truncate">{q.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-zinc-600">{q.company ?? '—'}</td>
                    <td className="px-5 py-3.5 text-sm text-zinc-500 whitespace-nowrap">
                      <span title={formatDate(q.created_at)}>{timeAgo(q.created_at)}</span>
                    </td>
                    <td className="px-5 py-3.5"><Badge status={q.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-sm text-zinc-500">
            No quotation requests match your filters.
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-200 text-sm">
            <span className="text-zinc-500">Page {page} of {totalPages} · {total} results</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={pageHref(page - 1)} className="rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 px-3 py-1.5 text-xs transition-colors">Previous</Link>}
              {page < totalPages && <Link href={pageHref(page + 1)} className="rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 px-3 py-1.5 text-xs transition-colors">Next</Link>}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}