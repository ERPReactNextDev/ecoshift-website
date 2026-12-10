'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, Save } from 'lucide-react'

interface JobForm {
  title: string
  category: string
  jobType: string
  location: string
  description: string
  qualifications: string // one per line
  status: 'Open' | 'Closed' | 'Draft'
}

const EMPTY_FORM: JobForm = {
  title: '',
  category: '',
  jobType: '',
  location: '',
  description: '',
  qualifications: '',
  status: 'Open',
}

const JOB_TYPE_SUGGESTIONS = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Project-based']
const CATEGORY_SUGGESTIONS = ['Sales', 'Engineering', 'Operations', 'Admin', 'Field']

export default function JobEditor({ jobId }: { jobId?: string }) {
  const router = useRouter()
  const isNew = !jobId
  const [form, setForm] = useState<JobForm>(EMPTY_FORM)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isNew) return
    let cancelled = false
    fetch(`/api/admin/jobs/${jobId}`, { cache: 'no-store' })
      .then(async res => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load job')
        if (cancelled) return
        const j = data.job
        setForm({
          title: j.title ?? '',
          category: j.category ?? '',
          jobType: j.jobType ?? '',
          location: j.location ?? '',
          description: j.description ?? '',
          qualifications: Array.isArray(j.qualifications) ? j.qualifications.join('\n') : '',
          status: j.status ?? 'Draft',
        })
      })
      .catch(err => { if (!cancelled) setError(err?.message || 'Failed to load job') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [jobId, isNew])

  const set = <K extends keyof JobForm>(key: K, value: JobForm[K]) =>
    setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async () => {
    setError('')
    if (!form.title.trim()) return setError('Title is required')

    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      jobType: form.jobType.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      qualifications: form.qualifications
        .split('\n')
        .map(q => q.trim())
        .filter(Boolean),
      status: form.status,
    }

    setSaving(true)
    try {
      const res = await fetch(isNew ? '/api/admin/jobs' : `/api/admin/jobs/${jobId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Save failed')
      router.push('/admin/jobs')
      router.refresh()
    } catch (err: any) {
      setError(err?.message || 'Save failed')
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

  const inputCls = 'h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30'
  const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/jobs" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100" aria-label="Back to jobs">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-zinc-900">{isNew ? 'New job posting' : 'Edit job posting'}</h1>
            <p className="text-sm text-zinc-500">Shown on the careers page when status is Open</p>
          </div>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isNew ? 'Publish' : 'Save changes'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Details */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Position details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Title *</label>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Sales Representative — LED Lighting"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input
              value={form.category}
              onChange={e => set('category', e.target.value)}
              list="job-categories"
              placeholder="e.g. Sales"
              className={inputCls}
            />
            <datalist id="job-categories">
              {CATEGORY_SUGGESTIONS.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>Job type</label>
            <input
              value={form.jobType}
              onChange={e => set('jobType', e.target.value)}
              list="job-types"
              placeholder="e.g. Full-time"
              className={inputCls}
            />
            <datalist id="job-types">
              {JOB_TYPE_SUGGESTIONS.map(t => <option key={t} value={t} />)}
            </datalist>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Location</label>
            <input
              value={form.location}
              onChange={e => set('location', e.target.value)}
              placeholder="e.g. Cebu City, Cebu"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Status</label>
            <select
              value={form.status}
              onChange={e => set('status', e.target.value as JobForm['status'])}
              className={inputCls}
            >
              <option value="Open">Open — visible on careers page</option>
              <option value="Closed">Closed — hidden from careers page</option>
              <option value="Draft">Draft — hidden from careers page</option>
            </select>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Description</h2>
        <p className="mt-0.5 text-xs text-zinc-500">Overview of the role — shown on the application page</p>
        <textarea
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="What the role involves, responsibilities, and what we offer…"
          rows={6}
          className="mt-4 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
      </section>

      {/* Qualifications */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Qualifications</h2>
        <p className="mt-0.5 text-xs text-zinc-500">One qualification per line — shown as bullet points</p>
        <textarea
          value={form.qualifications}
          onChange={e => set('qualifications', e.target.value)}
          placeholder={'At least 2 years of sales experience\nStrong communication skills\nWilling to travel'}
          rows={6}
          className="mt-4 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
      </section>
    </div>
  )
}
