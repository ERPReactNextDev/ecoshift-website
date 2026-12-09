'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Lightbulb, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

const SESSION_KEY = 'ecoshift-exit-intent-shown'

export default function ExitIntentQuote() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return

    let fired = false
    const onMouseLeave = (e: MouseEvent) => {
      if (fired || e.clientY > 0 || e.relatedTarget) return
      fired = true
      sessionStorage.setItem(SESSION_KEY, '1')
      setOpen(true)
    }

    // Only trigger after the visitor has scrolled a bit — real engagement signal.
    let scrolledEnough = false
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.5) scrolledEnough = true
    }

    const handler = (e: MouseEvent) => {
      if (!scrolledEnough) return
      onMouseLeave(e)
    }

    document.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('mouseleave', handler)

    return () => {
      document.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', handler)
    }
  }, [])

  const dismiss = () => setOpen(false)

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
            aria-hidden="true"
          />
          <div className="pointer-events-none fixed inset-0 z-[95] flex items-end justify-center p-4 sm:items-center">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="exit-intent-title"
              className="pointer-events-auto w-full max-w-md"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
            <div className="relative overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-900/10">
              <button
                type="button"
                onClick={dismiss}
                aria-label="Close"
                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="bg-brand-700 px-7 pb-6 pt-8 text-white">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                  <Lightbulb className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 id="exit-intent-title" className="mt-4 text-xl font-bold leading-snug">
                  Need help choosing the right lighting?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Tell us about your project and our team will recommend products and send you a
                  quotation — usually within one business day.
                </p>
              </div>

              <div className="flex flex-col gap-3 px-7 py-6">
                <Link
                  href="/quote"
                  onClick={dismiss}
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  Request a free quote
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  onClick={dismiss}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full border border-slate-300 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-600 hover:text-brand-700"
                >
                  Talk to our team
                </Link>
                <button
                  type="button"
                  onClick={dismiss}
                  className="text-center text-xs text-slate-400 transition-colors hover:text-slate-600"
                >
                  No thanks, I&apos;ll keep browsing
                </button>
              </div>
            </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
