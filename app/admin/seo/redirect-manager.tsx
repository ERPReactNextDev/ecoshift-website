'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  initialRedirects: { id: string; source: string; destination: string; statusCode: number; note: string | null }[]
  staticRedirects: Record<string, string>
  available: boolean
  setupError?: string
}

export default function RedirectManager({ initialRedirects, staticRedirects, available, setupError }: Props) {
  const router = useRouter()
  const [redirects, setRedirects] = useState(initialRedirects)
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [statusCode, setStatusCode] = useState<301 | 302>(301)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  async function addRedirect() {
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      const res = await fetch('/api/admin/redirects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, destination, statusCode, note })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
      setRedirects(prev => [
        { id: `new-${Date.now()}`, source, destination, statusCode, note: note || null },
        ...prev
      ])
      setSource('')
      setDestination('')
      setNote('')
      setSaved(true)
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add redirect')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/redirects', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
      setRedirects(prev => prev.filter(r => r.id !== id))
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      {!available ? (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 mb-4">
          Redirect storage is not set up yet. Run{' '}
          <code className="text-xs bg-white/60 px-1 rounded">
            supabase/migrations/20261209140000_add_redirects.sql
          </code>{' '}
          in the Supabase SQL editor. The static legacy redirects below still work.
          {setupError && <div className="mt-1 text-xs opacity-80">{setupError}</div>}
        </div>
      ) : (
        <>
          {/* Add form */}
          <div className="flex flex-wrap gap-2 items-end mb-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-600">Source (old path)</label>
              <input
                type="text"
                value={source}
                onChange={e => setSource(e.target.value)}
                placeholder="/old-page"
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono w-40"
              />
            </div>
            <span className="text-zinc-400 pb-2">→</span>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-600">Destination</label>
              <input
                type="text"
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="/new-page"
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-mono w-40"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-600">Type</label>
              <select
                value={statusCode}
                onChange={e => setStatusCode(Number(e.target.value) as 301 | 302)}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
              >
                <option value={301}>301 (permanent)</option>
                <option value={302}>302 (temporary)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
              <label className="text-xs font-medium text-zinc-600">Note (optional)</label>
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Why this redirect exists"
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
              />
            </div>
            <button
              onClick={addRedirect}
              disabled={busy || !source || !destination}
              className="btn-primary px-4 py-1.5 text-sm disabled:opacity-50"
            >
              {busy ? 'Adding…' : 'Add'}
            </button>
          </div>
          {saved && <p className="text-xs text-green-700 mb-3">Redirect added — live within 60 seconds.</p>}

          {/* DB redirects */}
          {redirects.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase mb-2">Managed redirects</h3>
              <div className="space-y-2">
                {redirects.map(r => (
                  <div key={r.id} className="flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-2">
                    <code className="text-xs text-zinc-700">{r.source}</code>
                    <span className="text-zinc-400">→</span>
                    <code className="text-xs text-emerald-700">{r.destination}</code>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                      {r.statusCode}
                    </span>
                    {r.note && <span className="text-xs text-zinc-400 truncate flex-1">{r.note}</span>}
                    <button
                      onClick={() => remove(r.id)}
                      disabled={busy}
                      className="text-xs text-red-600 hover:underline ml-auto shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {redirects.length === 0 && (
            <p className="text-sm text-zinc-400 mb-4">No managed redirects yet.</p>
          )}
        </>
      )}

      {/* Static legacy redirects (always shown) */}
      {Object.keys(staticRedirects).length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-zinc-500 uppercase mb-2">Static legacy redirects (in code)</h3>
          <div className="space-y-1">
            {Object.entries(staticRedirects).map(([from, to]) => (
              <div key={from} className="flex items-center gap-3 text-xs">
                <code className="text-zinc-600">{from}</code>
                <span className="text-zinc-400">→</span>
                <code className="text-emerald-700">{to}</code>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <p className="text-xs text-zinc-400 mt-3">
        Get warnings when content moves: the site audit flags pages that fail to load — add a redirect
        here to recover that traffic. Adding a redirect also pings IndexNow for the destination.
      </p>
    </div>
  )
}
