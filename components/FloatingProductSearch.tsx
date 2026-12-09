'use client'

import { useEffect, useState } from 'react'
import ProductSearchBox from './ProductSearchBox'
import MobileCategoryFilter from './MobileCategoryFilter'
import ProductCategoryOptions, { type ProductCategoryOption } from './ProductCategoryOptions'

interface Props {
  category: string
  search: string
  sort: string
  total: number
  page: number
  perPage: number
  sortOptions: { value: string; label: string }[]
  categoryOptions: ProductCategoryOption[]
}

export default function FloatingProductSearch({
  category,
  search,
  sort,
  total,
  page,
  perPage,
  sortOptions,
  categoryOptions
}: Props) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const originalSearch = document.getElementById('products-search-form')
    if (!originalSearch) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(!entry.isIntersecting),
      { rootMargin: '-72px 0px 0px 0px' }
    )
    observer.observe(originalSearch)
    return () => observer.disconnect()
  }, [])

  if (!isVisible) return null

  return (
    <div className="fixed inset-x-0 top-[4.5rem] z-40 border-b border-zinc-200 bg-white/95 px-4 py-3 shadow-md backdrop-blur sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
        <div className="flex min-w-0 items-center gap-2 lg:order-1">
          <p className="min-w-0 truncate text-xs text-zinc-500 sm:text-sm lg:shrink-0" aria-live="polite">
            {total === 0
              ? 'No products found'
              : `Showing ${(page - 1) * perPage + 1}–${Math.min(page * perPage, total)} of ${total} product${total !== 1 ? 's' : ''}`}
          </p>
          {categoryOptions.length > 0 && (
            <MobileCategoryFilter activeCategory={category} idPrefix="sticky">
              <ProductCategoryOptions items={categoryOptions} />
            </MobileCategoryFilter>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-2 lg:contents">
          <div className="min-w-0 flex-1 lg:order-2">
            <ProductSearchBox
              formId="floating-product-search-form"
              category={category}
              sort={sort}
            />
          </div>
          <form method="GET" action="/products" className="flex shrink-0 items-center gap-1 lg:order-3 sm:gap-2">
            {category && <input type="hidden" name="category" value={category} />}
            {search && <input type="hidden" name="search" value={search} />}
            <label htmlFor="floating-sort-products" className="sr-only lg:not-sr-only lg:shrink-0 lg:text-sm lg:font-medium lg:text-zinc-600">Sort by</label>
            <select
              id="floating-sort-products"
              name="sort"
              defaultValue={sort}
              className="h-9 w-[7rem] shrink-0 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-800 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30 sm:h-10 sm:w-auto sm:min-w-36 sm:px-3 sm:text-sm"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-lg bg-brand-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:h-10 sm:px-4 sm:text-sm"
            >
              Apply
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
