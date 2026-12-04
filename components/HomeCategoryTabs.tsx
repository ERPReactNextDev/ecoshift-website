'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  ArrowRight,
  Battery,
  ChevronLeft,
  ChevronRight,
  Lamp,
  LampCeiling,
  Lightbulb,
  Package,
  Plug,
  Search,
  Siren,
  Sun,
  Wrench,
  Zap,
  type LucideIcon
} from 'lucide-react'

interface Props {
  categories: string[]
}

// 6 columns x 2 rows on large screens
const CATEGORIES_PER_PAGE = 12

type Direction = 'next' | 'prev' | 'none'

// Pick a fitting icon from the category name; falls back to a package icon.
function iconFor(category: string): LucideIcon {
  const c = category.toLowerCase()
  if (/emergency|exit|siren/.test(c)) return Siren
  if (/downlight|ceiling|recessed|surface|panel/.test(c)) return LampCeiling
  if (/bollard|post|pole|garden|lantern/.test(c)) return Lamp
  if (/solar|sun/.test(c)) return Sun
  if (/flood|high ?power|street|high ?bay/.test(c)) return Zap
  if (/bulb|filament|led|tube|strip|light|lamp/.test(c)) return Lightbulb
  if (/batter|power ?bank|charg|inverter|ups/.test(c)) return Battery
  if (/accessor|tool|install/.test(c)) return Wrench
  if (/plug|socket|outlet|switch|cable|wire|extension/.test(c)) return Plug
  if (/electric|breaker|circuit|energy/.test(c)) return Zap
  return Package
}

/**
 * E-commerce style "Shop by category" grid. Each card links straight to the
 * filtered product list. Kept under the old file name so existing imports still work.
 */
export default function HomeCategoryTabs({ categories }: Props) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [direction, setDirection] = useState<Direction>('none')
  const normalizedSearch = search.trim().toLowerCase()
  const filteredCategories = normalizedSearch
    ? categories.filter(category => category.toLowerCase().includes(normalizedSearch))
    : categories
  const pageCount = Math.ceil(filteredCategories.length / CATEGORIES_PER_PAGE)
  const displayedCategories = filteredCategories.slice(
    page * CATEGORIES_PER_PAGE,
    (page + 1) * CATEGORIES_PER_PAGE
  )

  const goPrev = () => {
    if (page === 0) return
    setDirection('prev')
    setPage(page - 1)
  }

  const goNext = () => {
    if (page >= pageCount - 1) return
    setDirection('next')
    setPage(page + 1)
  }

  const animationClass =
    direction === 'next'
      ? 'cat-slide-next'
      : direction === 'prev'
        ? 'cat-slide-prev'
        : 'cat-fade-up'

  const navButtonClass =
    'group inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-brand-700 transition-all duration-200 hover:border-brand-500 hover:bg-brand-50 hover:shadow-md active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-zinc-200 disabled:hover:bg-white disabled:hover:shadow-none disabled:active:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

  return (
    <div>
      <style>{`
        @keyframes cat-slide-next {
          from { opacity: 0; transform: translateX(32px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes cat-slide-prev {
          from { opacity: 0; transform: translateX(-32px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes cat-fade-up {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .cat-slide-next { animation: cat-slide-next 380ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .cat-slide-prev { animation: cat-slide-prev 380ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .cat-fade-up    { animation: cat-fade-up 300ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .cat-slide-next, .cat-slide-prev, .cat-fade-up { animation: none; }
        }
      `}</style>

      <div className="relative mx-auto mb-5 max-w-xl">
        <label htmlFor="category-search" className="sr-only">Search product categories</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
        <input
          id="category-search"
          type="search"
          value={search}
          onChange={event => {
            setSearch(event.target.value)
            setDirection('none')
            setPage(0)
          }}
          placeholder="Search product categories..."
          className="h-12 w-full rounded-full border border-zinc-200 bg-white pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {displayedCategories.length > 0 ? (
        <div className="overflow-x-clip">
          <ul
            key={`${page}-${normalizedSearch}`}
            className={`grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4 ${animationClass}`}
          >
            {displayedCategories.map(category => {
              const Icon = iconFor(category)
              return (
                <li key={category}>
                  <Link
                    href={`/products?category=${encodeURIComponent(category)}`}
                    className="group relative flex h-full flex-col items-center overflow-hidden rounded-3xl border border-zinc-200 bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand-600 hover:bg-brand-600 hover:shadow-xl hover:shadow-brand-900/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:p-5"
                  >
                    <span
                      className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-300/0 blur-2xl transition-colors group-hover:bg-brand-300/25"
                      aria-hidden="true"
                    />
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-500 text-white shadow-lg shadow-brand-600/25 transition-all duration-300 group-hover:scale-110 group-hover:from-white/25 group-hover:to-white/25 group-hover:text-white group-hover:shadow-brand-900/10">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="relative mt-3 break-words text-xs font-bold uppercase leading-snug tracking-wide text-zinc-900 transition-colors group-hover:text-white">
                      {category}
                    </h3>
                    <span className="relative mt-auto inline-flex items-center gap-1 pt-2 text-xs font-semibold text-brand-700 transition-colors group-hover:text-white">
                      Shop now
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-zinc-300 bg-white px-4 py-8 text-center text-sm text-zinc-500">
          No product categories match your search.
        </p>
      )}

      {pageCount > 1 && (
        <nav className="mt-5 flex items-center justify-center gap-4" aria-label="Product category pages">
          <button
            type="button"
            onClick={goPrev}
            disabled={page === 0}
            aria-label="Previous product categories"
            className={navButtonClass}
          >
            <ChevronLeft className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5 group-disabled:translate-x-0" aria-hidden="true" />
          </button>
          <span key={page} className="cat-fade-up min-w-20 text-center text-sm font-medium text-zinc-600" aria-live="polite">
            Page {page + 1} of {pageCount}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={page === pageCount - 1}
            aria-label="Next product categories"
            className={navButtonClass}
          >
            <ChevronRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-disabled:translate-x-0" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  )
}