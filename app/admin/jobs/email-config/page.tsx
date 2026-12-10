'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, Loader2, Save, Mail } from 'lucide-react'

export default function EmailConfigPage() {
  const [hrEmail, setHrEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    loadConfig()
  }, [])

  async function loadConfig() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/email-config', { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load email config')
      if (data.config) {
        setHrEmail(data.config.hr_email || '')
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load email config')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setError('')
    setSuccess(false)
    if (!hrEmail.trim()) return setError('HR email is required')
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(hrEmail.trim())) return setError('Invalid email address')

    setSaving(true)
    try {
      const res = await fetch('/api/admin/email-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hrEmail: hrEmail.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save email config')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err: any) {
      setError(err?.message || 'Failed to save email config')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <a href="/admin/jobs" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100" aria-label="Back to jobs">
          <ArrowLeft className="h-4 w-4" />
        </a>
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Email Configuration</h1>
          <p className="text-sm text-zinc-500">Configure where job applications are forwarded</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Email configuration saved successfully
        </div>
      )}

      {/* Form */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100">
            <Mail className="h-5 w-5 text-brand-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-bold text-zinc-900">HR Email</h2>
            <p className="mt-1 text-xs text-zinc-500">
              New job applications will be forwarded to this email address via Resend.
              The sender will be the applicant&rsquo;s email.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="hr-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500">
            HR Email Address *
          </label>
          <input
            id="hr-email"
            type="email"
            value={hrEmail}
            onChange={e => setHrEmail(e.target.value)}
            placeholder="hr@ecoshift.com"
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Configuration
          </button>
        </div>
      </section>

      {/* Info */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 text-sm text-zinc-600">
        <p className="font-semibold text-zinc-900">How it works</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>When an applicant submits a career application, their resume and details are stored in Supabase.</li>
          <li>An email is sent via Resend from the applicant&rsquo;s email to this configured HR email.</li>
          <li>The email includes the applicant&rsquo;s name, phone, bio, position applied for, and a link to their resume.</li>
        </ul>
      </div>
    </div>
  )
}
