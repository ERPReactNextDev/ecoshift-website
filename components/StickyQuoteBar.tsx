'use client'

import { useEffect, useState, type ReactNode } from 'react'

// Shows a bottom bar once the main quote block (#quote-card) is scrolled past
export default function StickyQuoteBar({ name, price, children }: { name: string; price: string; children: ReactNode }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const update = () => {
      const card = document.getElementById('quote-card')
      if (!card) return
      const passed = card.getBoundingClientRect().bottom < 0
      // hide at the very bottom so the site footer stays readable
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120
      setShow(passed && !atEnd)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] transition-[transform,visibility] duration-200 motion-reduce:transition-none ${
        show ? 'visible translate-y-0' : 'invisible translate-y-full'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-2 lg:px-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-900">{name}</p>
          <p className="text-sm text-zinc-600">{price}</p>
        </div>
        <div className="w-full shrink-0 sm:w-72">{children}</div>
      </div>
    </div>
  )
}