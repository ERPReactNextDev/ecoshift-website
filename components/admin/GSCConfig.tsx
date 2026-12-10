'use client'

import { useState, useEffect } from 'react'

interface GSCConfigProps {
  onSuccess?: () => void
}

export function GSCConfig({ onSuccess }: GSCConfigProps) {
  const [clientId, setClientId] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [siteUrl, setSiteUrl] = useState('')
  const [configured, setConfigured] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [envSiteUrl, setEnvSiteUrl] = useState('')

  useEffect(() => {
    // Auto-fetch site URL from env var
    const url = process.env.NEXT_PUBLIC_SITE_URL || ''
    setEnvSiteUrl(url)
    if (url && !siteUrl) {
      setSiteUrl(`sc-domain:${url.replace(/^https?:\/\//, '').replace(/\/$/, '')}`)
    }

    // Check if already configured
    fetch('/api/admin/gsc/config')
      .then(res => res.json())
      .then(data => {
        setConfigured(data.configured)
        if (data.siteUrl) setSiteUrl(data.siteUrl)
      })
      .catch(() => {})
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/admin/gsc/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, clientSecret, siteUrl })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to save configuration')
        return
      }

      setConfigured(true)
      onSuccess?.()
    } catch (err) {
      setError('Failed to save configuration')
    } finally {
      setLoading(false)
    }
  }

  const handleClear = async () => {
    if (!confirm('Are you sure you want to clear the GSC configuration?')) return

    setLoading(true)
    try {
      const response = await fetch('/api/admin/gsc/config', {
        method: 'DELETE'
      })

      if (response.ok) {
        setConfigured(false)
        setClientId('')
        setClientSecret('')
      }
    } catch {
      setError('Failed to clear configuration')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-zinc-900">Google Search Console</h2>
        {configured && (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            Connected
          </span>
        )}
      </div>

      {configured ? (
        <div className="space-y-4">
          <p className="text-sm text-zinc-600">
            GSC is configured. Click "Connect" in the dashboard to authorize and fetch search analytics.
          </p>
          <button
            onClick={handleClear}
            disabled={loading}
            className="text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
          >
            Clear configuration
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="gsc-client-id" className="text-sm font-medium text-zinc-700">
              Client ID
            </label>
            <input
              id="gsc-client-id"
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="From Google Cloud Console"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="gsc-client-secret" className="text-sm font-medium text-zinc-700">
              Client Secret
            </label>
            <input
              id="gsc-client-secret"
              type="password"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="From Google Cloud Console"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="gsc-site-url" className="text-sm font-medium text-zinc-700">
              Site URL
            </label>
            <input
              id="gsc-site-url"
              type="text"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="sc-domain:your-domain.com"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
            <p className="text-xs text-zinc-500">
              Format: sc-domain:your-domain.com or https://your-domain.com
              {envSiteUrl && (
                <span className="block mt-1 text-brand-600">
                  Auto-detected from NEXT_PUBLIC_SITE_URL: {envSiteUrl}
                </span>
              )}
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Configuration'}
          </button>

          <p className="text-xs text-zinc-500">
            Get credentials from{' '}
            <a
              href="https://console.cloud.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-600 hover:underline"
            >
              Google Cloud Console
            </a>
          </p>
        </form>
      )}
    </div>
  )
}
