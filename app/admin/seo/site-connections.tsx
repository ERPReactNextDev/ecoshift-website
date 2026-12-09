'use client'

import { useState } from 'react'

export interface ConnectionItem {
  platform: string
  label: string
  metaName: string
  instructions: string
  signupUrl: string
  envVar: string
  code: string | null
  source: 'database' | 'env' | 'none'
}

interface Props {
  initialConnections: ConnectionItem[]
  available: boolean
  setupError?: string
}

const SOURCE_BADGE: Record<string, { label: string; className: string }> = {
  database: { label: 'Saved', className: 'bg-green-50 text-green-700 border-green-200' },
  env: { label: 'From env var', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  none: { label: 'Not connected', className: 'bg-zinc-50 text-zinc-500 border-zinc-200' }
}

export default function SiteConnections({ initialConnections, available, setupError }: Props) {
  const [connections, setConnections] = useState(initialConnections)
  const [codes, setCodes] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  async function save(platform: string) {
    const code = (codes[platform] || '').trim()
    if (!code) {
      setError('Enter a verification code first.')
      return
    }
    setBusy(platform)
    setError(null)
    setSaved(null)
    try {
      const res = await fetch('/api/admin/site-connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, code })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
      setConnections(prev =>
        prev.map(c => (c.platform === platform ? { ...c, code, source: 'database' } : c))
      )
      setCodes(prev => ({ ...prev, [platform]: '' }))
      setSaved(platform)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setBusy(null)
    }
  }

  async function remove(platform: string) {
    setBusy(platform)
    setError(null)
    try {
      const res = await fetch('/api/admin/site-connections', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
      setConnections(prev =>
        prev.map(c => (c.platform === platform ? { ...c, code: null, source: 'none' } : c))
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      {available ? (
        <div className="space-y-3">
          {connections.map(conn => {
            const badge = SOURCE_BADGE[conn.source] ?? SOURCE_BADGE.none
            return (
              <div key={conn.platform} className="rounded-lg border border-zinc-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <div className="font-medium text-zinc-900">{conn.label}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-lg border ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mb-2">{conn.instructions}</p>
                <a
                  href={conn.signupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-emerald-700 hover:underline mb-3 inline-block"
                >
                  Get your verification code →
                </a>

                {conn.code && (
                  <div className="mb-2 text-xs text-zinc-600">
                    Meta tag:{' '}
                    <code className="bg-zinc-100 px-1 rounded break-all">
                      &lt;meta name=&quot;{conn.metaName}&quot; content=&quot;{conn.code.slice(0, 24)}
                      {conn.code.length > 24 ? '…' : ''}&quot;&gt;
                    </code>
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={codes[conn.platform] ?? ''}
                    onChange={e => setCodes(prev => ({ ...prev, [conn.platform]: e.target.value }))}
                    placeholder={conn.code ? 'Replace code…' : 'Paste verification code…'}
                    className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-mono"
                  />
                  <button
                    onClick={() => save(conn.platform)}
                    disabled={busy === conn.platform}
                    className="btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
                  >
                    {busy === conn.platform ? 'Saving…' : 'Save'}
                  </button>
                  {conn.source === 'database' && (
                    <button
                      onClick={() => remove(conn.platform)}
                      disabled={busy === conn.platform}
                      className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {saved === conn.platform && (
                  <p className="text-xs text-green-700 mt-1">
                    Saved — the verification meta tag now renders on every page.
                  </p>
                )}
              </div>
            )
          })}

          <p className="text-xs text-zinc-400">
            Codes can also be provided via environment variables ({connections.map(c => c.envVar.split('_')[0]).join(', ')} …).
            Database entries take precedence.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
          Site connections storage is not set up yet. Run{' '}
          <code className="text-xs bg-white/60 px-1 rounded">
            supabase/migrations/20261209130000_add_site_connections.sql
          </code>{' '}
          in the Supabase SQL editor, then reload. Until then, verification codes can only come from
          environment variables.
          {setupError && <div className="mt-1 text-xs opacity-80">{setupError}</div>}
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  )
}
