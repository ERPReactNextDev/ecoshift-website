'use client'

import { useState } from 'react'

export interface BotRuleItem {
  userAgent: string
  name: string
  owner: string
  description: string
  allowed: boolean
}

interface Props {
  initialRules: BotRuleItem[]
  available: boolean
  blockedCount: number
  setupError?: string
}

export default function BotBlocker({ initialRules, available, blockedCount, setupError }: Props) {
  const [rules, setRules] = useState(initialRules)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const blocked = rules.filter(r => !r.allowed).length

  async function toggle(userAgent: string, currentlyAllowed: boolean) {
    setBusy(userAgent)
    setError(null)
    setRules(prev =>
      prev.map(r => (r.userAgent === userAgent ? { ...r, allowed: !currentlyAllowed } : r))
    )
    try {
      const res = await fetch('/api/admin/bot-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userAgent, allowed: !currentlyAllowed })
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Failed (${res.status})`)
      }
    } catch (e) {
      setRules(prev =>
        prev.map(r => (r.userAgent === userAgent ? { ...r, allowed: currentlyAllowed } : r))
      )
      setError(e instanceof Error ? e.message : 'Failed to update rule')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      {!available && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 mb-4">
          Bot rules storage is not set up yet. Run{' '}
          <code className="text-xs bg-white/60 px-1 rounded">
            supabase/migrations/20261209150000_add_bot_rules.sql
          </code>{' '}
          in the Supabase SQL editor, then reload. Until then, all bots are allowed by default.
          {setupError && <div className="mt-1 text-xs opacity-80">{setupError}</div>}
        </div>
      )}

      <p className="text-xs text-zinc-500 mb-4">
        {blocked} of {rules.length} AI systems blocked. Blocking a bot adds a
        <code className="mx-1 text-[10px] bg-zinc-100 px-1 rounded">Disallow: /</code>
        rule for it in robots.txt within a minute. Allowed bots are simply not mentioned.
      </p>

      <div className="space-y-2">
        {rules.map(rule => (
          <button
            key={rule.userAgent}
            onClick={() => toggle(rule.userAgent, rule.allowed)}
            disabled={busy === rule.userAgent}
            className="w-full text-left rounded-lg border border-zinc-200 bg-white p-3 hover:border-zinc-300 transition-colors disabled:opacity-60"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-zinc-900">{rule.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                    {rule.owner}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">{rule.description}</p>
              </div>
              {/* Toggle switch */}
              <span
                className={`relative inline-block w-10 h-6 shrink-0 rounded-full transition-colors ${
                  rule.allowed ? 'bg-emerald-500' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                    rule.allowed ? 'left-5' : 'left-1'
                  }`}
                />
              </span>
            </div>
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
    </div>
  )
}
