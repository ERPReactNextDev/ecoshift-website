'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Lightbulb, Search } from 'lucide-react'

interface Props {
  categories: string[]
  /** Optional: category name -> number of products in it. */
  categoryCounts?: Record<string, number>
  /** Optional: category name -> representative product image. */
  categoryImages?: Record<string, string>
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

export default function HomeCategoryTabs({
  categories,
  categoryCounts,
  categoryImages,
}: Props) {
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
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {shown.map(category => {
            const count = categoryCounts?.[category]
            const image = categoryImages?.[category]
            return (
              <li key={category}>
                <Link
                  href={`/products?category=${encodeURIComponent(category)}`}
                  className="group relative flex aspect-[1.18] min-h-36 h-full flex-col justify-end overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-brand-900 to-brand-700 p-4 text-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-950/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:aspect-[1.25] sm:p-5"
                >
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-800 to-emerald-950">
                      <Lightbulb className="h-14 w-14 text-white/20" aria-hidden="true" />
                    </span>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" aria-hidden="true" />
                  <span className="relative flex items-end justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-snug text-white sm:text-base">
                        {prettyName(category)}
                      </span>
                      {typeof count === 'number' && (
                        <span className="mt-1 block text-xs text-white/75">
                          {count} {count === 1 ? 'product' : 'products'}
                        </span>
                      )}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 transition-all group-hover:border-white group-hover:bg-white group-hover:text-brand-800">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </span>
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