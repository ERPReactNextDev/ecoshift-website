'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, Save, ImagePlus, Upload, X } from 'lucide-react'

interface ProjectForm {
  title: string
  client: string
  category: string
  description: string
  imageUrl: string
  sortOrder: number
  isFeatured: boolean
}

const EMPTY_FORM: ProjectForm = {
  title: '',
  client: '',
  category: '',
  description: '',
  imageUrl: '',
  sortOrder: 0,
  isFeatured: false,
}

const CATEGORY_SUGGESTIONS = ['Commercial Lighting', 'Industrial Lighting', 'Retail Lighting', 'Healthcare Lighting', 'Institutional Lighting', 'Architectural Lighting']

function ImageField({
  label, value, onChange, onUpload, uploading,
}: {
  label: string
  value: string
  onChange: (url: string) => void
  onUpload: (file: File) => Promise<string | null>
  uploading: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return
    const url = await onUpload(file)
    if (url) onChange(url)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
          Upload
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={e => { handleFile(e.target.files?.[0]); e.target.value = '' }}
        />
      </div>
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-zinc-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-36 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 top-2 rounded-full bg-zinc-900/60 p-1 text-white hover:bg-zinc-900/80"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]) }}
          className={`flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-xs font-medium transition-colors ${
            dragOver ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-zinc-300 text-zinc-500 hover:border-brand-400 hover:text-brand-700'
          }`}
        >
          <ImagePlus className="h-5 w-5" />
          Click or drop an image
        </button>
      )}
      <input
        type="url"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="…or paste an image URL"
        className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
    </div>
  )
}

export default function ProjectEditor({ projectId }: { projectId?: string }) {
  const router = useRouter()
  const isNew = !projectId
  const [form, setForm] = useState<ProjectForm>(EMPTY_FORM)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    if (isNew) return
    let cancelled = false
    fetch(`/api/admin/projects/${projectId}`, { cache: 'no-store' })
      .then(async res => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load project')
        if (cancelled) return
        const p = data.project
        setForm({
          title: p.title ?? '',
          client: p.client ?? '',
          category: p.category ?? '',
          description: p.description ?? '',
          imageUrl: p.imageUrl ?? '',
          sortOrder: p.sortOrder ?? 0,
          isFeatured: p.isFeatured ?? false,
        })
      })
      .catch(err => { if (!cancelled) setError(err?.message || 'Failed to load project') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [projectId, isNew])

  const uploadImage = async (file: File): Promise<string | null> => {
    const fd = new FormData()
    fd.set('file', file)
    const res = await fetch('/api/admin/blogs/upload', { method: 'POST', body: fd })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      alert(data.error || 'Image upload failed')
      return null
    }
    return data.url ?? null
  }

  const set = <K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) =>
    setForm(f => ({ ...f, [key]: value }))

  const handleSubmit = async () => {
    setError('')
    if (!form.title.trim()) return setError('Title is required')
    if (!form.client.trim()) return setError('Client is required')

    const payload = {
      title: form.title.trim(),
      client: form.client.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || null,
      sortOrder: form.sortOrder,
      isFeatured: form.isFeatured,
    }

    setSaving(true)
    try {
      const res = await fetch(isNew ? '/api/admin/projects' : `/api/admin/projects/${projectId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Save failed')
      router.push('/admin/projects')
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
          <Link href="/admin/projects" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100" aria-label="Back to projects">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-zinc-900">{isNew ? 'New project' : 'Edit project'}</h1>
            <p className="text-sm text-zinc-500">Shown on the projects page</p>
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
        <h2 className="text-sm font-bold text-zinc-900">Project details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Title *</label>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Corporate Office LED Retrofit"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Client *</label>
            <input
              value={form.client}
              onChange={e => set('client', e.target.value)}
              placeholder="e.g. Confidential — BGC, Taguig"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input
              value={form.category}
              onChange={e => set('category', e.target.value)}
              list="project-categories"
              placeholder="e.g. Commercial Lighting"
              className={inputCls}
            />
            <datalist id="project-categories">
              {CATEGORY_SUGGESTIONS.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>Sort order</label>
            <input
              type="number"
              value={form.sortOrder}
              onChange={e => set('sortOrder', parseInt(e.target.value) || 0)}
              className={inputCls}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={e => set('isFeatured', e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-brand-600"
              />
              Featured project
            </label>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Description</h2>
        <textarea
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Describe the project scope, results, and impact…"
          rows={5}
          className="mt-4 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
        />
      </section>

      {/* Image */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold text-zinc-900">Project image</h2>
        <div className="mt-4 max-w-md">
          <ImageField
            label="Image"
            value={form.imageUrl}
            onChange={url => set('imageUrl', url)}
            uploading={uploadingImage}
            onUpload={async file => {
              setUploadingImage(true)
              try { return await uploadImage(file) } finally { setUploadingImage(false) }
            }}
          />
        </div>
      </section>
    </div>
  )
}
