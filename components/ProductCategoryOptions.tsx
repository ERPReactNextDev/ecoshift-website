'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Flame, Search } from 'lucide-react'

export interface ProductCategoryOption {
  label: string
  value: string
  href: string
  active: boolean
  isPromo: boolean
}

interface Props {
  items: ProductCategoryOption[]
  pinnedValue?: string
  showHeading?: boolean
}

export default function ProductCategoryOptions({
  items,
  pinnedValue,
  showHeading = false
}: Props) {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLowerCase()
  const pinnedItem = pinnedValue === undefined
    ? undefined
    : items.find(item => item.value === pinnedValue)
  const pinnedItemMatches = Boolean(
    pinnedItem && pinnedItem.label.toLowerCase().includes(normalizedQuery)
  )
  const visibleItems = useMemo(
    () => items.filter(item =>
      (!pinnedItem || item.value !== pinnedItem.value) &&
      item.label.toLowerCase().includes(normalizedQuery)
    ),
    [items, normalizedQuery, pinnedItem]
  )

  function renderItem(item: ProductCategoryOption) {
    return (
      <li key={`${item.value}-${item.label}`}>
        <Link
          href={item.href}
          scroll={false}
          aria-current={item.active ? 'true' : undefined}
          className={`flex min-h-10 items-center rounded-lg px-3 text-sm capitalize transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
            item.active
              ? 'bg-brand-600 font-semibold text-white'
              : 'text-zinc-700 hover:bg-brand-50 hover:text-brand-800'
          }`}
        >
          <span className="min-w-0 flex-1 truncate">{item.label.toLowerCase()}</span>
          {item.isPromo && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-red-700 ring-1 ring-inset ring-red-200">
              <Flame className="h-3 w-3" aria-hidden="true" />
              HOT
            </span>
          )}
        </Link>
      </li>
    )
  }

  return (
    <nav aria-label="Product categories">
      <div className={showHeading
        ? 'sticky -top-3 z-20 -mx-3 -mt-3 border-b border-zinc-100 bg-white px-3 pb-2 pt-3'
        : 'sticky top-0 z-10 bg-white pb-2'
      }>
        {showHeading && (
          <p className="px-3 pb-2 pt-1 text-sm font-bold text-zinc-900">Shop by Product Category</p>
        )}
        <div className="relative px-2 pb-2">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <label htmlFor={showHeading ? 'desktop-category-search' : 'mobile-category-search'} className="sr-only">
            Search product categories
          </label>
          <input
            id={showHeading ? 'desktop-category-search' : 'mobile-category-search'}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search categories..."
            autoComplete="off"
            className="h-10 w-full border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </div>
        {pinnedItemMatches && pinnedItem && (
          <ul className="flex flex-col gap-0.5">{renderItem(pinnedItem)}</ul>
        )}
      </div>

      {visibleItems.length > 0 ? (
        <ul className="flex flex-col gap-0.5">{visibleItems.map(renderItem)}</ul>
      ) : !pinnedItemMatches ? (
        <p className="px-3 py-4 text-sm text-zinc-500" role="status">No matching categories found.</p>
      ) : null}
    </nav>
  )
}
