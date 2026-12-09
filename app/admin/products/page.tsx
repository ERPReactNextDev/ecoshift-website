import Link from 'next/link'
import { getProducts } from '@/lib/products'

export const dynamic = 'force-dynamic'

// Some catalog records store name as an object (e.g. { en: '...' }), which rendered as "[object Object]"
function text(v: unknown): string {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    for (const k of ['en', 'name', 'title', 'value', 'text']) {
      if (typeof o[k] === 'string') return o[k] as string
    }
    const first = Object.values(o).find(x => typeof x === 'string')
    if (typeof first === 'string') return first
  }
  return ''
}

function seoScore(product: {
  name: string
  seo?: { title?: string; description?: string; ogImage?: string }
  itemDescription?: string
  mainImage?: string
}): { score: number; issues: string[] } {
  const title = text(product.seo?.title) || product.name || ''
  const description = text(product.seo?.description) || text(product.itemDescription) || ''
  const issues: string[] = []

  if (!title || title.length < 30) issues.push('Title too short')
  else if (title.length > 60) issues.push('Title too long')
  if (!description || description.length < 70) issues.push('Description too short')
  else if (description.length > 160) issues.push('Description too long')
  if (!product.mainImage) issues.push('No image')
  if (!product.seo?.ogImage) issues.push('No OG image')

  return { score: Math.max(0, 100 - issues.length * 20), issues }
}

function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 80 ? { pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200', bar: 'bg-emerald-500' }
    : score >= 50 ? { pill: 'bg-amber-50 text-amber-700 ring-amber-200', bar: 'bg-amber-400' }
    : { pill: 'bg-rose-50 text-rose-700 ring-rose-200', bar: 'bg-rose-500' }
  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex min-w-[2.25rem] justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold ring-1 ring-inset tabular-nums ${tone.pill}`}>
        {score}
      </span>
      <span className="hidden xl:block h-1.5 w-14 rounded-full bg-zinc-100 overflow-hidden">
        <span className={`block h-full rounded-full ${tone.bar}`} style={{ width: `${score}%` }} />
      </span>
    </div>
  )
}

interface Props {
  searchParams: Promise<{ search?: string; page?: string }>
}

export default async function AdminProductsPage({ searchParams }: Props) {
  const params = await searchParams
  const search = params.search || ''
  const page = Math.max(1, parseInt(params.page || '1', 10) || 1)
  const perPage = 30

  const { products: allProducts, total } = await getProducts({
    search: search || undefined,
    page,
    perPage
  })

  const totalPages = Math.ceil(total / perPage)
  const from = total === 0 ? 0 : (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  const rows = allProducts.map(p => {
    const name = text(p.name)
    return { ...p, name, _seo: seoScore({ ...p, name }) }
  })
  const badCount = rows.filter(p => p._seo.score < 80).length

  const pageHref = (n: number) => `/admin/products?page=${n}${search ? `&search=${encodeURIComponent(search)}` : ''}`

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Products</h1>
          <p className="text-sm text-zinc-500 mt-1">
            {total} products
            {badCount > 0 && (
              <span className="ml-2 inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                {badCount} on this page need SEO fixes
              </span>
            )}
          </p>
        </div>
        <form method="GET" className="flex gap-2">
          <input
            id="search"
            type="search"
            name="search"
            aria-label="Search products"
            defaultValue={search}
            placeholder="Search name or item code"
            className="h-10 w-full md:w-72 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          />
          <button type="submit" className="h-10 rounded-lg bg-brand-600 hover:bg-brand-700 px-4 text-sm font-medium text-white transition-colors">
            Search
          </button>
          {search && (
            <Link href="/admin/products" className="h-10 inline-flex items-center rounded-lg border border-zinc-200 bg-white px-4 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors">
              Clear
            </Link>
          )}
        </form>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-left text-xs font-medium text-zinc-500">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Item code</th>
                <th className="px-5 py-3">SEO score</th>
                <th className="px-5 py-3">Issues</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map(p => {
                const shown = p._seo.issues.slice(0, 2)
                const extra = p._seo.issues.length - shown.length
                return (
                  <tr key={p.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="px-5 py-3 max-w-[380px]">
                      <Link href={`/admin/products/${p.slug}`} className="flex items-center gap-3 group">
                        {p.mainImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.mainImage} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover bg-zinc-100 ring-1 ring-zinc-200" />
                        ) : (
                          <div className="h-10 w-10 shrink-0 rounded-lg bg-zinc-100 ring-1 ring-zinc-200 flex items-center justify-center text-xs text-zinc-400">–</div>
                        )}
                        <div className="min-w-0">
                          <div className={`text-sm font-medium truncate group-hover:text-brand-700 transition-colors ${p.name ? 'text-zinc-900' : 'text-zinc-400 italic'}`}>
                            {p.name || 'Untitled product'}
                          </div>
                          <div className="text-xs text-zinc-500 truncate">{p.slug}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-xs font-mono text-zinc-600 whitespace-nowrap">{p.itemCode}</td>
                    <td className="px-5 py-3"><ScoreBadge score={p._seo.score} /></td>
                    <td className="px-5 py-3">
                      {p._seo.issues.length === 0 ? (
                        <span className="text-xs font-medium text-emerald-700">All good</span>
                      ) : (
                        <div className="flex flex-wrap gap-1" title={p._seo.issues.join(', ')}>
                          {shown.map(issue => (
                            <span key={issue} className="rounded-md bg-rose-50 px-1.5 py-0.5 text-xs text-rose-700 ring-1 ring-inset ring-rose-200 whitespace-nowrap">
                              {issue}
                            </span>
                          ))}
                          {extra > 0 && <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600">+{extra}</span>}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
                        p.status === 'published' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-zinc-100 text-zinc-600 ring-zinc-200'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link href={`/admin/products/${p.slug}`} className="text-sm font-medium text-brand-700 hover:text-brand-600 whitespace-nowrap">
                        Edit SEO
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {rows.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-zinc-700">No products found</p>
            {search && <p className="text-sm text-zinc-500 mt-1">Try a different name or item code.</p>}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3 text-sm">
            <span className="text-zinc-500">Showing {from}–{to} of {total}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 mr-1">Page {page} of {totalPages}</span>
              {page > 1 && <Link href={pageHref(page - 1)} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 transition-colors">Previous</Link>}
              {page < totalPages && <Link href={pageHref(page + 1)} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 transition-colors">Next</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}