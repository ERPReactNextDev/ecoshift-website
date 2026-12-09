'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu, ShoppingCart, X } from 'lucide-react'
import HeaderSearch from '@/components/HeaderSearch'
import { useQuote } from '@/lib/quote-context'
import { btnPrimary } from '@/lib/home-ui'

const NAV = [
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Blog' },
  { href: '/branches', label: 'Branches' },
  { href: '/contact', label: 'Contact' }
]

function active(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/')
}

export default function Header() {
  const { count } = useQuote()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Shadow and bg appear only after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  // Lock scroll while the mobile menu is open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const fn = () => mq.matches && setOpen(false)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  const qLabel = count > 0 ? (count > 99 ? '99+' : String(count)) : null

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b border-transparent transition-all duration-300 ${
          scrolled
            ? 'border-slate-200/80 bg-white/90 shadow-[0_4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="flex h-24 items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo — white outline via masked layer + soft drop shadow */}
          <Link href="/" className="relative inline-block h-11 shrink-0" aria-label="Ecoshift Corporation, home">
            <span
              aria-hidden="true"
              className={`absolute -inset-[3px] bg-white transition-opacity duration-300 [mask-image:url(/logo/ecoshift.png)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat] [-webkit-mask-image:url(/logo/ecoshift.png)] [-webkit-mask-size:contain] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] ${
                scrolled ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <Image
              src="/logo/ecoshift.png"
              alt="Ecoshift Corporation"
              width={200}
              height={52}
              priority
              className={`relative h-11 w-auto object-contain transition-all duration-300 ${
                scrolled ? '' : 'drop-shadow-[0_2px_5px_rgba(0,0,0,0.35)]'
              }`}
            />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 items-center justify-start gap-1 pl-8 lg:flex">
            {NAV.map(({ href, label }) => {
              const on = active(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={on ? 'page' : undefined}
                  className={`px-4 py-2 text-[15px] font-medium underline-offset-[10px] decoration-2 transition-colors hover:underline ${
                    scrolled
                      ? on
                        ? 'text-brand-700 underline decoration-brand-600 hover:decoration-brand-600'
                        : 'text-slate-700 hover:text-brand-700 hover:decoration-brand-600'
                      : on
                        ? 'text-white underline decoration-white/60 hover:decoration-white/80 [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]'
                        : 'text-white hover:text-white/80 hover:decoration-white/60 [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <HeaderSearch scrolled={scrolled} />
            <Link
              href="/quote"
              className={`relative flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${
                scrolled
                  ? 'border border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700'
                  : 'border border-white/40 bg-white/10 text-white shadow-[0_2px_10px_rgba(0,0,0,0.25)] backdrop-blur-sm [text-shadow:0_1px_4px_rgba(0,0,0,0.6)] hover:bg-white/20 hover:border-white/60'
              }`}
              aria-label={`Quote basket${count > 0 ? `, ${count} items` : ''}`}
            >
              <ShoppingCart className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Quote</span>
              {qLabel && (
                <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded bg-brand-600 px-1 text-xs font-medium text-white">
                  {qLabel}
                </span>
              )}
            </Link>

            <Link
              href="/quote"
              onClick={(e) => {
                if (pathname === '/') {
                  e.preventDefault()
                  window.dispatchEvent(new CustomEvent('ecoshift:open-quote'))
                }
              }}
              className={`${btnPrimary} hidden rounded-full lg:inline-flex`}
            >
              Request a Quote
            </Link>

            <button
              type="button"
              onClick={() => setOpen(o => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 lg:hidden ${
                scrolled
                  ? 'border border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700'
                  : 'border border-white/40 bg-white/10 text-white shadow-[0_2px_10px_rgba(0,0,0,0.25)] backdrop-blur-sm [text-shadow:0_1px_4px_rgba(0,0,0,0.6)] hover:bg-white/20'
              }`}
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer — slides in from the right */}
      <div
        aria-hidden={!open}
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`fixed right-0 top-0 z-50 flex h-full w-72 max-w-[85vw] flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <span className="text-sm font-bold uppercase tracking-wider text-slate-800">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex flex-1 flex-col divide-y divide-slate-200 overflow-y-auto px-5">
          {NAV.map(({ href, label }) => {
            const on = active(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? 'page' : undefined}
                className={`py-4 text-base font-medium ${on ? 'text-brand-700' : 'text-slate-700'}`}
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-slate-200 p-5">
          <Link
            href="/quote"
            onClick={(e) => {
              if (pathname === '/') {
                e.preventDefault()
                setOpen(false)
                window.dispatchEvent(new CustomEvent('ecoshift:open-quote'))
              }
            }}
            className={`${btnPrimary} w-full rounded-full`}
          >
            Request a Quote{qLabel ? ` (${qLabel})` : ''}
          </Link>
        </div>
      </div>
    </>
  )
}
