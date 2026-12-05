'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'

interface Props {
  categories: string[]
  /** Optional: category name -> number of products in it. */
  categoryCounts?: Record<string, number>
}

const PAGE_SIZE = 12
const ACRONYMS = new Set(['ac', 'dc', 'led', 'ip', 'ups', 'pir', 'cob', 'smd', 'rgb', 'pv', 'usb'])

// "AC BOLLARD" -> "AC Bollard"; acronyms stay uppercase.
function prettyName(category: string): string {
  return category
    .toLowerCase()
    .split(' ')
    .map(word => (ACRONYMS.has(word) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ')
}

export default function HomeCategoryTabs({ categories, categoryCounts }: Props) {
  const [search, setSearch] = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)

  const query = search.trim().toLowerCase()
  const filtered = query ? categories.filter(c => c.toLowerCase().includes(query)) : categories
  const shown = filtered.slice(0, visible)
  const remaining = filtered.length - shown.length

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-600">{filtered.length} categories</p>
        <div className="relative w-full sm:w-72">
          <label htmlFor="category-search" className="sr-only">
            Search product categories
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            id="category-search"
            type="search"
            value={search}
            onChange={event => {
              setSearch(event.target.value)
              setVisible(PAGE_SIZE)
            }}
            placeholder="Search categories"
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </div>
      </div>

      {shown.length > 0 ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map(category => {
            const count = categoryCounts?.[category]
            return (
              <li key={category}>
                <Link
                  href={`/products?category=${encodeURIComponent(category)}`}
                  className="group flex h-full items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-4 transition-colors hover:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-brand-700">
                      {prettyName(category)}
                    </span>
                    {typeof count === 'number' && (
                      <span className="mt-0.5 block text-sm text-zinc-500">
                        {count} {count === 1 ? 'product' : 'products'}
                      </span>
                    )}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-brand-700"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-zinc-300 bg-white px-4 py-8 text-center text-sm text-zinc-600">
          No categories match your search.
        </p>
      )}

      {remaining > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible(v => v + PAGE_SIZE)}
            className="rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 transition-colors hover:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Show {Math.min(PAGE_SIZE, remaining)} more
          </button>
        </div>
      )}
    </div>
  )
}