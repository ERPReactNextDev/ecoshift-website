import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Search, SearchX, X } from 'lucide-react'
import { getAllProducts, getProducts, extractProductCategories, PROMO_CATEGORY } from '@/lib/products'
import type { ProductSort } from '@/lib/products'
import { STORE_BRAND } from '@/lib/store'
import ProductCard from '@/components/ProductCard'
import Breadcrumbs from '@/components/Breadcrumbs'
import MobileCategoryFilter from '@/components/MobileCategoryFilter'
import FloatingProductSearch from '@/components/FloatingProductSearch'
import ScrollToTopOnCategoryChange from '@/components/ScrollToTopOnCategoryChange'
import { SITE_URL } from '@/lib/site'
import { buildSocialMeta } from '@/lib/social-meta'
import { btnAmber, btnGhostDark, panelGreen } from '@/lib/ui'

export const revalidate = 300

const siteUrl = SITE_URL

const { openGraph, twitter } = buildSocialMeta({
  path: '/products',
  title: 'Products | Ecoshift Corporation',
  description: 'Browse LED and solar lighting products with Ecoshift item codes across all brands. Filter by category or search by name, then request a quote',
  type: 'website'
})
export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse LED and solar lighting products with Ecoshift item codes across all brands. Filter by category or search by name, then request a quote',
  alternates: { canonical: `${siteUrl}/products` },
  openGraph,
  twitter
}

const PER_PAGE = 24

interface Props {
  searchParams: Promise<{ category?: string; search?: string; sort?: string; page?: string }>
}

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' }
]

function isProductSort(value: string): value is ProductSort {
  return SORT_OPTIONS.some(option => option.value === value)
}

// 1 … 4 5 [6] 7 8 … 20  — keeps pagination short on any screen
function getPageItems(current: number, total: number): (number | 'gap')[] {
  const wanted = new Set([1, total, current - 1, current, current + 1])
  const pages = Array.from(wanted).filter(p => p >= 1 && p <= total).sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push('gap')
    out.push(p)
  })
  return out
}

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams
  const category = params.category ?? ''
  const search = params.search ?? ''
  const sortParam = params.sort ?? ''
  const sort: ProductSort = isProductSort(sortParam) ? sortParam : 'name-asc'
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)

  const everything = await getAllProducts()

  const { products, total } = await getProducts({
    productFamily: category || undefined,
    search: search || undefined,
    sort,
    page,
    perPage: PER_PAGE
  })

  const productCategories = extractProductCategories(everything)
  const totalPages = Math.ceil(total / PER_PAGE)

  const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Products' }]

  function buildUrl(p: {
    page?: string | null
    category?: string | null
    search?: string | null
    sort?: ProductSort
  }) {
    const qs = new URLSearchParams()
    const cat = p.category !== undefined ? p.category : category
    const sr = p.search !== undefined ? p.search : search
    const order = p.sort !== undefined ? p.sort : sort
    const pg = p.page ?? null
    if (cat) qs.set('category', cat)
    if (sr) qs.set('search', sr)
    if (order !== 'name-asc') qs.set('sort', order)
    if (pg && pg !== '1') qs.set('page', pg)
    return `/products${qs.toString() ? '?' + qs.toString() : ''}`
  }

  const hasFilters = Boolean(category || search)
  const pageBtn =
    'inline-flex h-11 min-w-11 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

  const categoryItems = [{ label: 'All products', value: '' }, ...productCategories.map(c => ({ label: c, value: c }))]
  const categoryFilterItems = categoryItems.slice(1)

  function renderCategoryItem(c: (typeof categoryItems)[number]) {
    const active = category === c.value
    return (
      <li key={c.label}>
        <Link
          href={buildUrl({ category: c.value, page: null })}
          scroll={false}
          aria-current={active ? 'true' : undefined}
          className={`flex min-h-10 items-center rounded-lg px-3 text-sm capitalize transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
            active
              ? 'bg-brand-600 font-semibold text-white'
              : 'text-zinc-700 hover:bg-brand-50 hover:text-brand-800'
          }`}
        >
          <span className="min-w-0 flex-1 truncate">{c.label.toLowerCase()}</span>
          {c.value === PROMO_CATEGORY && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-red-700 ring-1 ring-inset ring-red-200">
              <Flame className="h-3 w-3" aria-hidden="true" />
              HOT
            </span>
          )}
        </Link>
      </li>
    )
  }

  // Shared product-category list (mobile drawer and desktop sidebar)
  const categoryList = <ul className="flex flex-col gap-0.5">{categoryItems.map(renderCategoryItem)}</ul>
  const categoryFilterList = <ul className="flex flex-col gap-0.5">{categoryFilterItems.map(renderCategoryItem)}</ul>

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <ScrollToTopOnCategoryChange category={category} />
      <FloatingProductSearch category={category} search={search} sort={sort} />
      <Breadcrumbs items={breadcrumbs} path="/products" />

      {/* Slim header: title + centered search (Shopee-style) */}
      <section className={`${panelGreen} mt-4 px-4 py-5 sm:px-10 sm:py-8`}>
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
            {STORE_BRAND} LED and solar lighting
          </h1>
          <p className="mt-1 hidden text-sm text-zinc-600 sm:block">Browse products with Ecoshift item codes across all brands. Add items to your quote and we&rsquo;ll send pricing</p>

          <form id="products-search-form" method="GET" action="/products" role="search" className="mt-4 flex items-center gap-2">
            {category && <input type="hidden" name="category" value={category} />}
            {sort !== 'name-asc' && <input type="hidden" name="sort" value={sort} />}
            <div className="relative flex-1">
              <label htmlFor="search" className="sr-only">Search products</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
              <input
                id="search"
                type="search"
                name="search"
                placeholder="Search by product name or item code…"
                defaultValue={search}
                className="h-12 w-full rounded-full border-0 bg-white pl-11 pr-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              aria-label="Search"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:px-8"
            >
              <Search className="h-5 w-5 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>
        </div>
      </section>

      {/* Mobile / tablet: collapsible filter (auto-closes after choosing). Hidden on desktop. */}
      {productCategories.length > 0 && (
        <MobileCategoryFilter activeCategory={category}>{categoryList}</MobileCategoryFilter>
      )}

      <div className="mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        {/* Main column */}
        <div className="min-w-0">
          {/* Result summary + active filters */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-zinc-500" aria-live="polite">
                {total === 0
                  ? 'No products found'
                  : `Showing ${(page - 1) * PER_PAGE + 1}–${Math.min(page * PER_PAGE, total)} of ${total} product${total !== 1 ? 's' : ''}`}
              </p>
              <form method="GET" action="/products" className="flex items-center gap-2">
                {category && <input type="hidden" name="category" value={category} />}
                {search && <input type="hidden" name="search" value={search} />}
                <label htmlFor="sort-products" className="shrink-0 text-sm font-medium text-zinc-600">Sort by</label>
                <select
                  id="sort-products"
                  name="sort"
                  defaultValue={sort}
                  className="h-10 min-w-36 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                >
                  {SORT_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  Apply
                </button>
              </form>
            </div>

            {hasFilters && (
              <ul className="flex flex-wrap items-center gap-2">
                {category && (
                  <li><FilterChip label={category} href={buildUrl({ category: '', page: null })} /></li>
                )}
                {search && (
                  <li><FilterChip label={`“${search}”`} href={buildUrl({ search: '', page: null })} /></li>
                )}
                <li>
                  <Link href="/products" scroll={false} className="px-1 text-sm font-semibold text-brand-700 hover:underline">
                    Clear all
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* Grid: 2 columns on phones, like a marketplace */}
          {products.length > 0 ? (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {products.map(product => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-zinc-400 shadow-sm">
                <SearchX className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-lg font-bold text-zinc-900">No products match your filters</p>
              <p className="mt-1 max-w-sm text-sm text-zinc-500">Try a different keyword, or remove a filter to see more of the catalog</p>
              <Link
                href="/products"
                scroll={false}
                className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand-600 px-6 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition-colors hover:bg-brand-700"
              >
                Clear filters
              </Link>
            </div>
          )}

          {/* Pagination (nag-s-scroll to top, para makita agad ang bagong page) */}
          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Product page navigation">
              {page > 1 ? (
                <Link href={buildUrl({ page: String(page - 1) })} className={`${pageBtn} gap-1 border border-zinc-200 bg-white text-zinc-700 hover:border-brand-500 hover:text-brand-700`} aria-label="Previous page">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Prev</span>
                </Link>
              ) : (
                <span className={`${pageBtn} gap-1 border border-zinc-100 text-zinc-300`} aria-hidden="true">
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Prev</span>
                </span>
              )}

              {/* Phones: just "Page x of y" */}
              <span className="px-3 text-sm font-semibold text-zinc-600 sm:hidden">
                Page {page} of {totalPages}
              </span>

              {/* Tablet/desktop: windowed page numbers */}
              <ul className="hidden items-center gap-1 sm:flex">
                {getPageItems(page, totalPages).map((p, i) =>
                  p === 'gap' ? (
                    <li key={`gap-${i}`} className="px-1 text-zinc-400" aria-hidden="true">…</li>
                  ) : (
                    <li key={p}>
                      <Link
                        href={buildUrl({ page: p === 1 ? null : String(p) })}
                        aria-current={page === p ? 'page' : undefined}
                        className={`${pageBtn} ${page === p ? 'pointer-events-none bg-brand-600 text-white shadow-md shadow-brand-600/20' : 'text-zinc-700 hover:bg-zinc-100'}`}
                      >
                        {p}
                      </Link>
                    </li>
                  )
                )}
              </ul>

              {page < totalPages ? (
                <Link href={buildUrl({ page: String(page + 1) })} className={`${pageBtn} gap-1 border border-zinc-200 bg-white text-zinc-700 hover:border-brand-500 hover:text-brand-700`} aria-label="Next page">
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <span className={`${pageBtn} gap-1 border border-zinc-100 text-zinc-300`} aria-hidden="true">
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" />
                </span>
              )}
            </nav>
          )}
        </div>

        {/* Desktop: filter sidebar on the RIGHT. Scrolls on its own. */}
        {productCategories.length > 0 && (
          <aside className="hidden lg:block" aria-label="Product filters">
            <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-3">
              {productCategories.length > 0 && (
                <nav aria-label="Product categories">
                  <div className="sticky -top-3 z-20 -mx-3 -mt-3 border-b border-zinc-100 bg-white px-3 pb-2 pt-3">
                    <p className="px-3 pb-2 pt-1 text-sm font-bold text-zinc-900">Product Category</p>
                    <ul className="flex flex-col gap-0.5">{renderCategoryItem(categoryItems[0])}</ul>
                  </div>
                  {categoryFilterList}
                </nav>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Lead CTA */}
      <section className="mt-14 sm:mt-20" aria-labelledby="catalog-cta">
        <div className={`${panelGreen} px-6 py-10 text-center sm:px-12 sm:py-14`}>
          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-[32rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-300/30 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 id="catalog-cta" className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">Can&rsquo;t find what you need?</h2>
            <p className="mt-3 text-zinc-600">Tell us about your project. Our team can recommend the right LED or solar lighting and prepare a quote</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/contact" className={btnAmber}>Talk to Our Team <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="/quote" className={btnGhostDark}>View My Quote</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function FilterChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-label={`Remove filter ${label}`}
      className="inline-flex min-h-9 max-w-[14rem] items-center gap-1.5 rounded-full bg-brand-50 px-3 text-sm font-medium capitalize text-brand-800 transition-colors hover:bg-brand-100"
    >
      <span className="truncate">{label.toLowerCase()}</span>
      <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    </Link>
  )
}