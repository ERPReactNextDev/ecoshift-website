'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  url: string
  title: string
  initiallyMarked: boolean
}

export default function CornerstoneToggle({ url, title, initiallyMarked }: Props) {
  const [marked, setMarked] = useState(initiallyMarked)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function toggle() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/cornerstone', {
        method: marked ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, title, pageType: 'page' })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Request failed (${res.status})`)
      }
      setMarked(!marked)
      router.refresh() // re-run analysis with the stricter (or normal) thresholds
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={toggle}
        disabled={busy}
        className={`px-4 py-2 text-sm rounded-xl border font-medium transition-colors disabled:opacity-50 ${
          marked
            ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
            : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
        }`}
      >
        {busy ? 'Saving…' : marked ? '★ Cornerstone (remove)' : '☆ Mark as Cornerstone'}
      </button>
      {error && <span className="text-xs text-red-600 max-w-xs text-right">{error}</span>}
    </div>
  )
}
