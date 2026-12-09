'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

// Thin top progress bar — starts instantly on internal link clicks so the
// user gets immediate feedback, creeps toward 90%, then completes when the
// route actually changes.
export default function RouteProgress() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingRef = useRef(false)

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (hideRef.current) clearTimeout(hideRef.current)
    timerRef.current = null
    hideRef.current = null
  }, [])

  const finish = useCallback(() => {
    clearTimers()
    pendingRef.current = false
    setProgress(100)
    hideRef.current = setTimeout(() => {
      setVisible(false)
      setProgress(0)
    }, 350)
  }, [clearTimers])

  // Complete the bar whenever the route changes
  useEffect(() => {
    if (pendingRef.current || visible) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams])

  // Start on internal navigations (capture phase so it fires before Next.js handles the click)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return

      const anchor = (e.target as HTMLElement).closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return

      const href = anchor.getAttribute('href') ?? ''
      if (!href.startsWith('/') || href.startsWith('//')) return

      // Same-page anchor links don't navigate
      const [path, hash] = href.split('#')
      if (hash && !path) return

      pendingRef.current = true
      clearTimers()
      setVisible(true)
      setProgress(15)

      // Ease toward 90% while waiting for the route to resolve
      timerRef.current = setInterval(() => {
        setProgress(p => (p < 90 ? p + Math.max(1, (90 - p) * 0.08) : p))
      }, 120)

      // Safety net: never leave the bar stuck if navigation fails
      hideRef.current = setTimeout(() => {
        if (pendingRef.current) finish()
      }, 15000)
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [clearTimers, finish])

  useEffect(() => clearTimers, [clearTimers])

  if (!visible) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]"
      role="progressbar"
      aria-label="Page loading"
    >
      <div
        className="h-full bg-gradient-to-r from-brand-600 via-brand-500 to-emerald-400 shadow-[0_0_8px_rgba(22,163,74,0.5)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
