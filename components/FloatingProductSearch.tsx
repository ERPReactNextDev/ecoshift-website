'use client'

import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'

interface Props {
  category: string
  search: string
  sort: string
}

export default function FloatingProductSearch({ category, search, sort }: Props) {
  const [isVisible, setIsVisible] = useState(false)
  const [query, setQuery] = useState(search)

  useEffect(() => {
    setQuery(search)
  }, [search])

  useEffect(() => {
    const originalSearch = document.getElementById('products-search-form')
    if (!originalSearch) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.boundingClientRect.bottom <= 72),
      { rootMargin: '-72px 0px 0px 0px' }
    )
    observer.observe(originalSearch)
    return () => observer.disconnect()
  }, [])

  if (!isVisible) return null

  return (
    <div className="fixed inset-x-0 top-[4.5rem] z-40 border-b border-zinc-200 bg-white/95 px-4 py-3 shadow-md backdrop-blur sm:px-6 lg:px-8">
      <form method="GET" action="/products" role="search" className="mx-auto flex max-w-3xl items-center gap-2">
        {category && <input type="hidden" name="category" value={category} />}
        {sort !== 'name-asc' && <input type="hidden" name="sort" value={sort} />}
        <label htmlFor="floating-product-search" className="sr-only">Search products</label>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input
            id="floating-product-search"
            type="search"
            name="search"
            placeholder="Search by product name or item code…"
            value={query}
            onChange={event => setQuery(event.target.value)}
            className="h-11 w-full rounded-full border border-zinc-200 bg-white pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </form>
    </div>
  )
}
