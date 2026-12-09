'use client'

import { useMemo, useState, useTransition, type FormEvent, type KeyboardEvent } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { LoaderCircle, Search } from 'lucide-react'
import { useProductSearch } from './ProductSearchProvider'

interface Props {
  formId: string
  category: string
  sort: string
}

export default function ProductSearchBox({ formId, category, sort }: Props) {
  const router = useRouter()
  const { items, query, setQuery } = useProductSearch()
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isPending, startTransition] = useTransition()

  const matches = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    if (term.length < 2) return []

    return items
      .filter(item =>
        item.name.toLocaleLowerCase().includes(term) ||
        item.itemCode.toLocaleLowerCase().includes(term) ||
        item.productFamily.toLocaleLowerCase().includes(term)
      )
      .slice(0, 8)
  }, [items, query])

  function navigateToProduct(slug: string) {
    setIsOpen(false)
    startTransition(() => router.push(`/products/${encodeURIComponent(slug)}`))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsOpen(false)

    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (query.trim()) params.set('search', query.trim())
    if (sort !== 'name-asc') params.set('sort', sort)

    const queryString = params.toString()
    startTransition(() => router.push(`/products${queryString ? `?${queryString}` : ''}`))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && matches.length > 0) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex(index => Math.min(index + 1, matches.length - 1))
    } else if (event.key === 'ArrowUp' && matches.length > 0) {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && isOpen && matches[activeIndex]) {
      event.preventDefault()
      navigateToProduct(matches[activeIndex].slug)
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  const inputId = `${formId}-input`
  const suggestionsId = `${formId}-suggestions`

  return (
    <>
      <form
        id={formId}
        method="GET"
        action="/products"
        role="search"
        onSubmit={handleSubmit}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        {category && <input type="hidden" name="category" value={category} />}
        {sort !== 'name-asc' && <input type="hidden" name="sort" value={sort} />}
        <div
          className="relative min-w-0 flex-1"
          onBlur={event => {
            const nextTarget = event.relatedTarget
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
              setIsOpen(false)
              setActiveIndex(-1)
            }
          }}
        >
          <label htmlFor={inputId} className="sr-only">Search products</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input
            id={inputId}
            type="search"
            name="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen && query.trim().length >= 2}
            aria-controls={suggestionsId}
            aria-activedescendant={isOpen && activeIndex >= 0 ? `${suggestionsId}-${activeIndex}` : undefined}
            autoComplete="off"
            placeholder="Search by product name or item code…"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={event => {
              setQuery(event.target.value)
              setActiveIndex(-1)
              setIsOpen(true)
            }}
            onKeyDown={handleKeyDown}
            className="h-10 w-full rounded-full border border-zinc-200 bg-white pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
          {isOpen && query.trim().length >= 2 && (
            <div
              id={suggestionsId}
              role="listbox"
              aria-label="Product suggestions"
              className="absolute inset-x-0 top-full z-[70] mt-2 max-h-[min(60vh,26rem)] overflow-y-auto border border-zinc-200 bg-white p-2 shadow-xl shadow-zinc-900/15"
            >
              {matches.length > 0 ? (
                matches.map((item, index) => (
                  <button
                    key={`${item.slug}-${item.itemCode}`}
                    id={`${suggestionsId}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseDown={event => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => navigateToProduct(item.slug)}
                    className={`flex w-full items-center gap-3 p-2 text-left transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      index === activeIndex ? 'bg-brand-50' : ''
                    }`}
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden border border-zinc-200 bg-zinc-50">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-contain"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[10px] text-zinc-400">No image</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-zinc-900">{item.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-500">
                        {item.itemCode}{item.productFamily ? ` · ${item.productFamily}` : ''}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-4 text-sm text-zinc-500" role="status">No matching products found.</p>
              )}
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={isPending}
          aria-label="Search"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-wait disabled:opacity-70 sm:px-5"
        >
          {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
          <span className="hidden sm:inline">{isPending ? 'Loading…' : 'Search'}</span>
        </button>
      </form>
      {isPending && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-white/80 backdrop-blur-sm" role="status" aria-live="polite">
          <div className="flex items-center gap-3 border border-zinc-200 bg-white px-6 py-4 shadow-lg">
            <LoaderCircle className="h-6 w-6 animate-spin text-brand-600" aria-hidden="true" />
            <span className="text-sm font-semibold text-zinc-800">Loading products…</span>
          </div>
        </div>
      )}
    </>
  )
}
