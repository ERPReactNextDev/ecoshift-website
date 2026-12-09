'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Loader2, PackageSearch, Search, X } from 'lucide-react'

interface SearchResult {
  id: string
  name: string
  slug: string
  itemCode: string
  image: string
  price: number
}

interface ProductSpecs {
  name: string
  slug: string
  itemCode: string
  itemDescription: string
  shortDescription: string
  productFamily: string
  brand: string
  mainImage: string
  price: number
  technicalSpecs: { specGroup: string; specs: { name: string; value: string }[] }[]
}

export default function HeaderSearch({ scrolled }: { scrolled: boolean }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [specs, setSpecs] = useState<ProductSpecs | null>(null)
  const [specsLoading, setSpecsLoading] = useState(false)
  const specsCache = useRef<Map<string, ProductSpecs>>(new Map())
  const pathname = usePathname()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  // Close on navigation
  useEffect(() => { setOpen(false) }, [pathname])

  // Focus input when the modal opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80)
  }, [open])

  // Escape to close + scroll lock
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Debounced live search
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setLoading(false)
      setSearched(false)
      setActiveId(null)
      setSpecs(null)
      return
    }

    setLoading(true)
    setSearched(false)
    const t = setTimeout(async () => {
      abortRef.current?.abort()
      const ctrl = new AbortController()
      abortRef.current = ctrl
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        const data = await res.json()
        const next: SearchResult[] = data.results ?? []
        setResults(next)
        setSearched(true)
        // Auto-preview the first result so the specs panel isn't empty
        if (next.length > 0) loadSpecs(next[0].id)
        else {
          setActiveId(null)
          setSpecs(null)
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults([])
          setSearched(true)
          setActiveId(null)
          setSpecs(null)
        }
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  async function loadSpecs(id: string) {
    if (activeId === id && specs) return
    setActiveId(id)

    const cached = specsCache.current.get(id)
    if (cached) {
      setSpecs(cached)
      return
    }

    setSpecsLoading(true)
    setSpecs(null)
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`)
      if (!res.ok) return
      const data: ProductSpecs = await res.json()
      specsCache.current.set(id, data)
      setSpecs(data)
    } catch {
      // leave panel empty on failure
    } finally {
      setSpecsLoading(false)
    }
  }

  const close = () => {
    setOpen(false)
    setQuery('')
    setResults([])
    setSearched(false)
    setActiveId(null)
    setSpecs(null)
  }

  const viewAll = `/products?search=${encodeURIComponent(query.trim())}`

  return (
    <>
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls="header-search-modal"
        aria-label={open ? 'Close search' : 'Search products'}
        className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
          open
            ? 'bg-brand-600 text-white'
            : scrolled
              ? 'border border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700'
              : 'border border-white/40 bg-white/10 text-white shadow-[0_2px_10px_rgba(0,0,0,0.25)] backdrop-blur-sm [text-shadow:0_1px_4px_rgba(0,0,0,0.6)] hover:bg-white/20'
        }`}
      >
        {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[90] bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              aria-hidden="true"
            />
            {/* Outer wrapper handles centering — motion animates transform on the inner card only */}
            <div className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center p-4">
              <motion.div
                id="header-search-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Search products"
                className="pointer-events-auto flex max-h-[84vh] w-full max-w-[1120px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-900/10"
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
              <div className="flex items-center gap-4 border-b border-slate-100 px-5">
                <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && query.trim().length >= 2) {
                      close()
                      router.push(viewAll)
                    }
                  }}
                  placeholder="Search products by name or item code…"
                  aria-label="Search products"
                  className="h-14 w-full bg-transparent text-base text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {loading && <Loader2 className="h-5 w-5 shrink-0 animate-spin text-brand-600" aria-hidden="true" />}
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close search"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_340px]">
                {/* Left: results */}
                <div className="max-h-[56vh] overflow-y-auto md:max-h-[62vh]" role="listbox" aria-label="Search results">
                  {query.trim().length < 2 ? (
                    <div className="px-5 py-10 text-center">
                      <p className="text-sm font-medium text-slate-600">What are you looking for?</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Type at least 2 characters — try a product name or item code
                      </p>
                    </div>
                  ) : loading && results.length === 0 ? (
                    <p className="px-5 py-10 text-center text-sm text-slate-400">Searching…</p>
                  ) : searched && results.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <p className="text-sm font-medium text-slate-600">
                        No products found for &ldquo;{query.trim()}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try a different keyword, or browse the full catalog
                      </p>
                    </div>
                  ) : (
                    <ul>
                      {results.map(r => {
                        const active = activeId === r.id
                        return (
                          <li key={r.id} role="option" aria-selected={active}>
                            <Link
                              href={`/products/${r.slug}`}
                              onClick={close}
                              onMouseEnter={() => loadSpecs(r.id)}
                              onFocus={() => loadSpecs(r.id)}
                              className={`flex items-center gap-4 px-5 py-3 transition-colors ${
                                active ? 'bg-brand-50' : 'hover:bg-slate-50'
                              }`}
                            >
                              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                                {r.image ? (
                                  <Image src={r.image} alt="" fill sizes="56px" className="object-contain p-1" />
                                ) : (
                                  <span className="flex h-full w-full items-center justify-center text-slate-300">
                                    <Search className="h-4 w-4" aria-hidden="true" />
                                  </span>
                                )}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-slate-800">{r.name}</span>
                                <span className="block truncate text-xs text-slate-400">
                                  {r.itemCode || 'Ecoshift product'}
                                </span>
                              </span>
                              {r.price > 0 && (
                                <span className="shrink-0 text-sm font-semibold text-brand-700">
                                  ₱{r.price.toLocaleString()}
                                </span>
                              )}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>

                {/* Right: hover specs preview (desktop) */}
                <aside
                  className="hidden max-h-[62vh] overflow-y-auto border-l border-slate-100 bg-slate-50/50 p-5 md:block"
                  aria-label="Product preview"
                >
                  {specsLoading || (activeId && !specs) ? (
                    <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-3 text-slate-400">
                      <Loader2 className="h-6 w-6 animate-spin text-brand-600" aria-hidden="true" />
                      <p className="text-xs">Loading specs…</p>
                    </div>
                  ) : specs ? (
                    <div>
                      <div className="flex items-start gap-4">
                        <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                          {specs.mainImage ? (
                            <Image src={specs.mainImage} alt={specs.name} fill sizes="80px" className="object-contain p-2" />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-slate-300">
                              <PackageSearch className="h-6 w-6" aria-hidden="true" />
                            </span>
                          )}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold leading-snug text-slate-900">{specs.name}</h3>
                          {specs.itemCode && (
                            <p className="mt-0.5 text-xs text-slate-400">Item code: {specs.itemCode}</p>
                          )}
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {specs.productFamily && (
                              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                                {specs.productFamily}
                              </span>
                            )}
                            {specs.brand && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                {specs.brand}
                              </span>
                            )}
                          </div>
                          {specs.price > 0 && (
                            <p className="mt-1.5 text-sm font-bold text-brand-700">
                              ₱{specs.price.toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>

                      {(specs.shortDescription || specs.itemDescription) && (
                        <p className="mt-4 line-clamp-4 text-xs leading-relaxed text-slate-500">
                          {specs.shortDescription || specs.itemDescription}
                        </p>
                      )}

                      {specs.technicalSpecs.length > 0 && (
                        <div className="mt-4 space-y-4">
                          {specs.technicalSpecs.map(group => (
                            <div key={group.specGroup}>
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                {group.specGroup}
                              </p>
                              <dl className="mt-1.5 space-y-1">
                                {group.specs.slice(0, 8).map(s => (
                                  <div key={s.name} className="flex gap-2 text-xs">
                                    <dt className="shrink-0 text-slate-400">{s.name}</dt>
                                    <dd className="min-w-0 flex-1 truncate font-medium text-slate-700" title={s.value}>
                                      {s.value}
                                    </dd>
                                  </div>
                                ))}
                                {group.specs.length > 8 && (
                                  <p className="text-[10px] text-slate-400">
                                    +{group.specs.length - 8} more specs
                                  </p>
                                )}
                              </dl>
                            </div>
                          ))}
                        </div>
                      )}

                      <Link
                        href={`/products/${specs.slug}`}
                        onClick={close}
                        className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                      >
                        View full details
                        <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-3 text-slate-400">
                      <PackageSearch className="h-8 w-8" strokeWidth={1.25} aria-hidden="true" />
                      <p className="px-4 text-center text-xs leading-relaxed">
                        Hover a product to preview its specifications
                      </p>
                    </div>
                  )}
                </aside>
              </div>

              {query.trim().length >= 2 && (
                <Link
                  href={viewAll}
                  onClick={close}
                  className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50"
                >
                  View all results for &ldquo;{query.trim()}&rdquo;
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
