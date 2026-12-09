'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { ArrowRight, ChevronDown, Flame, Menu, ShoppingCart, X } from 'lucide-react'
import { useQuote } from '@/lib/quote-context'

const NAV = [
  { href: '/',          label: 'Home' },
  { href: '/about',     label: 'About' },
  { href: '/blog',      label: 'Blog' },
  { href: '/branches',  label: 'Branches' },
  { href: '/careers',   label: 'Careers' },
  { href: '/contact',   label: 'Contact' },
  { href: '/products',  label: 'Products' },
  { href: '/projects',  label: 'Projects' },
]

function active(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')
}

function isCategoryResponse(value: unknown): value is { categories: string[] } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'categories' in value &&
    Array.isArray(value.categories) &&
    value.categories.every(category => typeof category === 'string')
  )
}

export default function Header() {
  const { count } = useQuote()
  const pathname  = usePathname()
  const router = useRouter()
  const [open, setOpen]       = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [productsMenuOpen, setProductsMenuOpen] = useState(false)
  const [productCategories, setProductCategories] = useState<string[] | null>(null)
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [categoriesError, setCategoriesError] = useState('')
  const [categorySearch, setCategorySearch] = useState('')
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0)
  const categoriesRequest = useRef<Promise<void> | null>(null)
  const productsMenuCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const filteredCategories = (productCategories ?? []).filter(category =>
    category.toLowerCase().includes(categorySearch.trim().toLowerCase())
  )

  function cancelProductsMenuClose() {
    if (!productsMenuCloseTimer.current) return
    clearTimeout(productsMenuCloseTimer.current)
    productsMenuCloseTimer.current = null
  }

  function scheduleProductsMenuClose() {
    cancelProductsMenuClose()
    productsMenuCloseTimer.current = setTimeout(() => {
      productsMenuCloseTimer.current = null
      closeProductsMenu()
    }, 150)
  }

  function closeProductsMenu() {
    cancelProductsMenuClose()
    setProductsMenuOpen(false)
    setCategorySearch('')
    setActiveCategoryIndex(0)
  }

  function selectProductCategory(category: string) {
    closeProductsMenu()
    router.push(`/products?category=${encodeURIComponent(category)}`)
  }

  function openProductsMenu() {
    cancelProductsMenuClose()
    setProductsMenuOpen(true)
    if (productCategories !== null || categoriesRequest.current) return

    setCategoriesError('')
    setCategoriesLoading(true)
    categoriesRequest.current = fetch('/api/product-categories')
      .then(async response => {
        if (!response.ok) throw new Error(`Product category request failed: ${response.status}`)
        const payload: unknown = await response.json()
        if (!isCategoryResponse(payload)) throw new Error('Invalid product category response')
        setProductCategories(payload.categories)
      })
      .catch(error => {
        console.error('[header] Could not load product categories:', error)
        setCategoriesError('Product categories could not be loaded.')
      })
      .finally(() => {
        categoriesRequest.current = null
        setCategoriesLoading(false)
      })
  }

  // Transparent → white on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setOpen(false)
    closeProductsMenu()
  }, [pathname])

  // Lock scroll while mobile menu is open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc) }
  }, [open])

  // Close on desktop breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const fn = () => mq.matches && setOpen(false)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  const qLabel = count > 0 ? (count > 99 ? '99+' : String(count)) : null

  // When scrolled: solid white with bottom border
  // When at top: fully transparent, no border
  const headerClass = scrolled
    ? 'bg-white/95 border-b border-rule shadow-sm backdrop-blur-md'
    : 'bg-white/95 border-b border-rule'

  // Nav link colors — always dark regardless of scroll state
  // Only the header background transitions (transparent → white)
  const navTextBase  = 'text-zinc-600 hover:text-brand-700'
  const navTextActive = 'text-brand-700'

  return (
    <>
      {/* ── Top bar ── */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${headerClass}`}>
        <div className="mx-auto flex h-[4.5rem] w-full max-w-none items-center gap-4 px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link href="/" className="shrink-0" aria-label="Ecoshift Corporation — Home">
            <Image
              src="/logo/ecoshift.png"
              alt="Ecoshift Corporation"
              width={200}
              height={52}
              priority
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* ── Desktop nav ── */}
          <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-px lg:flex">
            {NAV.map(({ href, label }) => {
              const on = active(pathname, href)
              const linkClass = `relative inline-flex items-center whitespace-nowrap px-2 py-2 text-sm font-semibold transition-colors xl:px-4 ${
                on ? navTextActive : navTextBase
              }`

              if (label === 'Products') {
                return (
                  <div
                    key={href}
                    className="relative"
                    onMouseEnter={openProductsMenu}
                    onMouseLeave={scheduleProductsMenuClose}
                    onFocus={openProductsMenu}
                    onBlur={event => {
                      const nextTarget = event.relatedTarget
                      if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
                        closeProductsMenu()
                      }
                    }}
                    onKeyDown={event => {
                      if (event.key === 'Escape') closeProductsMenu()
                    }}
                  >
                    <Link
                      href={href}
                      aria-current={on ? 'page' : undefined}
                      aria-expanded={productsMenuOpen}
                      aria-controls="products-category-menu"
                      className={linkClass}
                    >
                      {label}
                      <ChevronDown className="ml-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {on && (
                        <span
                          className="absolute inset-x-2 -bottom-px h-[2px] bg-brand-600 xl:inset-x-4"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                    {productsMenuOpen && (
                      <div
                        id="products-category-menu"
                        className="fixed inset-x-0 top-[4.5rem] z-50 border-y border-zinc-200 bg-white shadow-xl shadow-zinc-900/10"
                        onMouseEnter={openProductsMenu}
                        onMouseLeave={scheduleProductsMenuClose}
                      >
                        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                          <label htmlFor="product-category-combobox" className="sr-only">
                            Search product categories
                          </label>
                          <input
                            id="product-category-combobox"
                            type="search"
                            role="combobox"
                            aria-autocomplete="list"
                            aria-expanded="true"
                            aria-controls="product-category-options"
                            aria-activedescendant={
                              filteredCategories.length > 0
                                ? `product-category-option-${activeCategoryIndex}`
                                : undefined
                            }
                            autoComplete="off"
                            value={categorySearch}
                            onChange={event => {
                              setCategorySearch(event.target.value)
                              setActiveCategoryIndex(0)
                            }}
                            onKeyDown={event => {
                              if (event.key === 'ArrowDown' && filteredCategories.length > 0) {
                                event.preventDefault()
                                setActiveCategoryIndex(index => Math.min(index + 1, filteredCategories.length - 1))
                              } else if (event.key === 'ArrowUp' && filteredCategories.length > 0) {
                                event.preventDefault()
                                setActiveCategoryIndex(index => Math.max(index - 1, 0))
                              } else if (event.key === 'Enter' && filteredCategories[activeCategoryIndex]) {
                                event.preventDefault()
                                selectProductCategory(filteredCategories[activeCategoryIndex])
                              } else if (event.key === 'Escape') {
                                closeProductsMenu()
                              }
                            }}
                            placeholder="Search product category..."
                            className="h-10 w-full border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                          />
                          {categoriesLoading ? (
                            <p className="py-5 text-sm text-zinc-500" role="status">Loading categories…</p>
                          ) : categoriesError ? (
                            <div className="flex items-center justify-between gap-4 py-5">
                              <p className="text-sm text-red-700" role="alert">{categoriesError}</p>
                              <button
                                type="button"
                                onClick={openProductsMenu}
                                className="shrink-0 text-sm font-semibold text-brand-700 hover:underline"
                              >
                                Try again
                              </button>
                            </div>
                          ) : productCategories?.length ? (
                            <div
                              id="product-category-options"
                              role="listbox"
                              className="mt-4 grid max-h-[min(55vh,26rem)] grid-cols-1 gap-x-6 gap-y-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-4"
                              aria-label="Product categories"
                            >
                              {filteredCategories.map((category, index) => (
                                <button
                                  key={category}
                                  id={`product-category-option-${index}`}
                                  type="button"
                                  role="option"
                                  aria-selected={index === activeCategoryIndex}
                                  tabIndex={-1}
                                  onMouseDown={event => event.preventDefault()}
                                  onMouseEnter={() => setActiveCategoryIndex(index)}
                                  onClick={() => selectProductCategory(category)}
                                  className={`flex min-h-10 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm capitalize transition-colors hover:bg-brand-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                                    index === activeCategoryIndex ? 'bg-brand-600 text-white' : 'text-zinc-700'
                                  }`}
                                >
                                  <span>{category.toLowerCase()}</span>
                                  {category.toLowerCase() === 'promos' && (
                                    <span className="inline-flex shrink-0 items-center gap-1 border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-red-700">
                                      <Flame className="h-3 w-3" aria-hidden="true" />
                                      HOT
                                    </span>
                                  )}
                                </button>
                              ))}
                              {filteredCategories.length === 0 && (
                                <p className="col-span-full py-3 text-sm text-zinc-500" role="status">
                                  No matching product categories.
                                </p>
                              )}
                            </div>
                          ) : (
                            <p className="py-5 text-sm text-zinc-500">No product categories are available.</p>
                          )}
                        </div>
                        <div className="border-t border-zinc-100">
                          <div className="mx-auto flex max-w-7xl justify-end px-4 py-3 sm:px-6 lg:px-8">
                            <Link
                              href="/products"
                              onClick={closeProductsMenu}
                              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 transition-colors hover:text-brand-700"
                            >
                              View all products <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              }

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={on ? 'page' : undefined}
                  className={linkClass}
                >
                  {label}
                  {on && (
                    <span
                      className="absolute inset-x-4 -bottom-px h-[2px] bg-brand-600"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* ── Right actions ── */}
          <div className="ml-auto flex items-center gap-2">
            {/* Quote basket */}
            <Link
              href="/quote"
              className="relative flex h-10 items-center gap-1.5 rounded-lg border border-rule bg-paper px-3.5 text-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-700"
              style={{ borderRadius: 'var(--radius)' }}
              aria-label={`Quote basket${count > 0 ? ` — ${count} items` : ''}`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Quote</span>
              {qLabel && (
                <span
                  className="flex h-4 min-w-[1rem] items-center justify-center bg-brand-600 px-0.5 text-[0.6rem] font-extrabold text-white"
                  style={{ borderRadius: 'var(--radius)' }}
                >
                  {qLabel}
                </span>
              )}
            </Link>

            {/* Primary CTA */}
            <Link href="/quote" className="btn hidden lg:inline-flex">
              Get a Free Quote
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {/* Hamburger */}
            <button
              type="button"
              onClick={() => setOpen(o => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-rule bg-paper text-ink transition-colors hover:border-brand-600 hover:text-brand-700 lg:hidden"
              style={{ borderRadius: 'var(--radius)' }}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer ── */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`fixed inset-x-0 top-[4.5rem] z-40 border-b border-rule bg-paper transition-all duration-200 lg:hidden ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0 pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile" className="container flex flex-col divide-y divide-rule pb-6">
          {NAV.map(({ href, label }) => {
            const on = active(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? 'page' : undefined}
                className={`flex items-center justify-between py-4 text-base font-semibold transition-colors ${
                  on ? 'text-brand-700' : 'text-ink'
                }`}
              >
                <span className="flex items-center gap-2">
                  {on && <span className="inline-block h-1.5 w-1.5 bg-brand-600" aria-hidden="true" />}
                  {label}
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-400" />
              </Link>
            )
          })}
          <div className="pt-5">
            <Link href="/quote" className="btn w-full justify-center">
              Get a Free Quote
              {count > 0 && <span className="ml-1 opacity-75">({qLabel})</span>}
            </Link>
          </div>
        </nav>
      </div>
    </>
  )
}
